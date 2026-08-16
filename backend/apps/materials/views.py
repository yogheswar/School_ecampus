from django.db.models import Q, Count
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.accounts.permissions import IsStudent
from apps.accounts.models import StudentProfile
from .models import Subject, StudyMaterial
from .serializers import SubjectListSerializer, SubjectDetailSerializer


class StudentSubjectsListView(APIView):
    """
    GET /api/materials/subjects/
    Returns list of subjects available for the authenticated student's enrolled class.
    
    SECURITY:
      Student class & section are derived exclusively from request.user.student_profile.
      No query parameters can override identity.
    """

    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request, *args, **kwargs):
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
        academic_year = profile.academic_year or "2026-2027"

        if not student_class:
            return Response(
                {
                    "success": True,
                    "student": {
                        "class_name": "-",
                        "section": student_section or "-",
                        "academic_year": academic_year,
                    },
                    "count": 0,
                    "subjects": [],
                },
                status=status.HTTP_200_OK,
            )

        subjects = Subject.objects.filter(
            class_name__iexact=student_class,
            is_active=True,
        ).order_by("name")

        # Annotate visible material count considering section targeting
        section_q = Q(target_section__isnull=True) | Q(target_section__iexact="") | Q(target_section__iexact=student_section)
        
        # High school check for lab sessions
        is_high_school = student_class.upper() in {"IX", "X", "9", "10"}
        lab_q = Q() if is_high_school else ~Q(category=StudyMaterial.Category.LAB_SESSIONS)

        annotated_subjects = []
        for s in subjects:
            count = s.materials.filter(is_published=True).filter(section_q).filter(lab_q).count()
            s.visible_materials_count = count
            annotated_subjects.append(s)

        serializer = SubjectListSerializer(
            annotated_subjects,
            many=True,
            context={"request": request, "student_section": student_section},
        )

        return Response(
            {
                "success": True,
                "student": {
                    "class_name": student_class,
                    "section": student_section,
                    "academic_year": academic_year,
                },
                "count": len(annotated_subjects),
                "subjects": serializer.data,
            },
            status=status.HTTP_200_OK,
        )


class StudentSubjectDetailView(APIView):
    """
    GET /api/materials/subjects/<int:pk>/
    Returns detail and materials for a specific subject, filtered by category and search.
    
    SECURITY:
      Verifies that the requested subject belongs strictly to the authenticated
      student's class. Attempting to view a subject from another class returns 404.
    """

    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request, pk, *args, **kwargs):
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
        academic_year = profile.academic_year or "2026-2027"

        # Security check: Ensure subject belongs to student's class
        try:
            subject = Subject.objects.get(
                id=pk,
                class_name__iexact=student_class,
                is_active=True,
            )
        except Subject.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "detail": "Subject not found or not accessible for your enrolled class.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        selected_category = request.query_params.get("category", "").strip()
        search_query = request.query_params.get("search", "").strip()

        serializer = SubjectDetailSerializer(
            subject,
            context={
                "request": request,
                "student_section": student_section,
                "selected_category": selected_category,
                "search_query": search_query,
            },
        )

        # Available category definitions list for frontend UI tabs
        is_high_school = student_class.upper() in {"IX", "X", "9", "10"}
        categories_list = []
        for cat_code, cat_name in StudyMaterial.Category.choices:
            if cat_code == StudyMaterial.Category.LAB_SESSIONS and not is_high_school:
                continue
            categories_list.append(
                {
                    "code": cat_code,
                    "name": cat_name,
                    "count": serializer.data.get("categories_count", {}).get(cat_code, 0),
                }
            )

        return Response(
            {
                "success": True,
                "student": {
                    "class_name": student_class,
                    "section": student_section,
                    "academic_year": academic_year,
                },
                "subject": serializer.data,
                "categories": categories_list,
            },
            status=status.HTTP_200_OK,
        )
