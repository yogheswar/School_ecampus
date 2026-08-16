from django.db.models import Q
from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.pagination import PageNumberPagination
from apps.accounts.permissions import IsStudent
from apps.accounts.models import StudentProfile
from .models import Announcement
from .serializers import AnnouncementSerializer


class StandardResultsSetPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 100


class StudentAnnouncementsView(APIView):
    """
    GET /api/announcements/

    Returns published, non-expired announcements visible to the authenticated student.

    SECURITY: Student identity (class, section) is derived exclusively from
    request.user → StudentProfile. No URL/query parameters affect visibility.
    Students cannot manipulate targeting by passing class/section in the URL.

    Targeting logic (backend enforced):
      SCHOOL_WIDE  → visible to ALL students
      CLASS        → visible only to students in target_class
      SECTION      → visible only to students in target_class AND target_section

    Expiry logic (backend enforced — records are NEVER deleted):
      No event_date  : expires published_at + 10 days
      Has event_date : expires event_date   + 5 days
    Expired records remain in the database for future Staff/Admin history.

    Correct processing order:
      1. Authenticated student identity from JWT
      2. Published filter (is_published=True)
      3. Targeting visibility filter
      4. Expiry filter (expires_at > now)
      5. Optional search (?search=query)
      6. Order newest first
      7. Pagination
      8. Response
    """

    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request, *args, **kwargs):
        # ----------------------------------------------------------------
        # Step 1: Resolve student identity from JWT (never from query params)
        # ----------------------------------------------------------------
        try:
            profile = request.user.student_profile
        except StudentProfile.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "detail": "Student profile record not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        student_class = (profile.class_name or "").strip()
        student_section = (profile.section or "").strip()

        # ----------------------------------------------------------------
        # Steps 2 & 3: Published + Targeting visibility filter
        # ----------------------------------------------------------------
        q_school_wide = Q(target_type=Announcement.TargetType.SCHOOL_WIDE)

        q_class = Q(target_type=Announcement.TargetType.CLASS) & Q(
            target_class__iexact=student_class
        )

        q_section = (
            Q(target_type=Announcement.TargetType.SECTION)
            & Q(target_class__iexact=student_class)
            & Q(target_section__iexact=student_section)
        )

        qs = Announcement.objects.filter(is_published=True).filter(
            q_school_wide | q_class | q_section
        ).distinct()

        # ----------------------------------------------------------------
        # Step 4: Expiry filter
        #
        # expires_at is a computed @property (not a DB column), so we
        # evaluate it in Python after the targeting DB query.
        #
        # Rules:
        #   - No event_date  : expires published_at + 10 days
        #   - Has event_date : expires event_date + 5 days (end of day)
        #
        # Expired records stay in the DB — only hidden from students.
        # Future Staff/Admin module will be able to see the full history.
        # ----------------------------------------------------------------
        now = timezone.now()
        valid_ids = [obj.id for obj in qs if obj.expires_at > now]
        qs = qs.filter(id__in=valid_ids)

        # ----------------------------------------------------------------
        # Step 5: Optional search — within already authorized, non-expired set
        # A student can only search within announcements they are authorized
        # to see and that have not expired.
        # ----------------------------------------------------------------
        search_query = request.query_params.get("search", "").strip()
        if search_query:
            qs = qs.filter(
                Q(title__icontains=search_query)
                | Q(description__icontains=search_query)
                | Q(published_by__icontains=search_query)
            )

        # ----------------------------------------------------------------
        # Step 6: Order newest first
        # ----------------------------------------------------------------
        qs = qs.order_by("-published_at", "-id")

        # ----------------------------------------------------------------
        # Step 7: Pagination
        # ----------------------------------------------------------------
        paginator = StandardResultsSetPagination()
        page = paginator.paginate_queryset(qs, request, view=self)

        serializer = AnnouncementSerializer(page, many=True, context={"request": request})

        return Response(
            {
                "success": True,
                "count": paginator.page.paginator.count,
                "total_pages": paginator.page.paginator.num_pages,
                "current_page": paginator.page.number,
                "next": paginator.get_next_link(),
                "previous": paginator.get_previous_link(),
                "results": serializer.data,
            },
            status=status.HTTP_200_OK,
        )
