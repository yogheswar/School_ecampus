"""
views.py — Notification API views for School E-Campus Portal

Module 8: Student In-App Notifications Center
Strict student isolation: All queries derive student identity from request.user.student_profile.
"""

from django.db.models import Q
from django.utils import timezone
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.pagination import PageNumberPagination

from .models import Notification
from .serializers import NotificationSerializer


class NotificationPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = "page_size"
    max_page_size = 50


class NotificationListView(APIView):
    """
    GET /api/notifications/
    Returns the authenticated student's notifications with pagination and filters.
    Query params:
      - ?page=1
      - ?page_size=20
      - ?unread=true (filters to unread notices only)
      - ?type=ANNOUNCEMENT | STUDY_MATERIAL | RESULT | etc.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = getattr(request.user, "student_profile", None)
        if not profile:
            return Response(
                {"detail": "No student profile associated with this account."},
                status=status.HTTP_403_FORBIDDEN,
            )

        now = timezone.now()
        qs = (
            Notification.objects.filter(
                recipient=profile,
                is_active=True,
            )
            .filter(Q(expires_at__isnull=True) | Q(expires_at__gt=now))
            .order_by("-created_at")
        )

        # Optional unread filter
        unread_only = request.query_params.get("unread", "").strip().lower()
        if unread_only in ("true", "1", "yes"):
            qs = qs.filter(is_read=False)

        # Optional type filter
        type_filter = request.query_params.get("type", "").strip().upper()
        if type_filter and type_filter in Notification.NotificationType.values:
            qs = qs.filter(notification_type=type_filter)

        # Calculate unread count for the student
        unread_count = (
            Notification.objects.filter(
                recipient=profile,
                is_read=False,
                is_active=True,
            )
            .filter(Q(expires_at__isnull=True) | Q(expires_at__gt=now))
            .count()
        )

        paginator = NotificationPagination()
        page_results = paginator.paginate_queryset(qs, request, view=self)
        serializer = NotificationSerializer(page_results, many=True)

        return paginator.get_paginated_response({
            "unread_count": unread_count,
            "notifications": serializer.data,
        })


class NotificationMarkReadView(APIView):
    """
    POST / PATCH /api/notifications/<id>/read/
    Marks a single notification belonging to the authenticated student as read.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request, pk=None):
        return self._mark_read(request, pk)

    def patch(self, request, pk=None):
        return self._mark_read(request, pk)

    def _mark_read(self, request, pk=None):
        profile = getattr(request.user, "student_profile", None)
        if not profile:
            return Response(
                {"detail": "No student profile associated with this account."},
                status=status.HTTP_403_FORBIDDEN,
            )

        try:
            notification = Notification.objects.get(
                id=pk,
                recipient=profile,
                is_active=True,
            )
        except Notification.DoesNotExist:
            return Response(
                {"detail": "Notification not found or access denied."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if not notification.is_read:
            notification.is_read = True
            notification.save(update_fields=["is_read", "updated_at"])

        # Return updated unread count
        now = timezone.now()
        unread_count = (
            Notification.objects.filter(
                recipient=profile,
                is_read=False,
                is_active=True,
            )
            .filter(Q(expires_at__isnull=True) | Q(expires_at__gt=now))
            .count()
        )

        return Response(
            {
                "success": True,
                "message": "Notification marked as read.",
                "unread_count": unread_count,
                "notification": NotificationSerializer(notification).data,
            },
            status=status.HTTP_200_OK,
        )


class NotificationMarkAllReadView(APIView):
    """
    POST / PATCH /api/notifications/mark-all-read/
    Marks all unread notifications belonging to the authenticated student as read.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        return self._mark_all_read(request)

    def patch(self, request):
        return self._mark_all_read(request)

    def _mark_all_read(self, request):
        profile = getattr(request.user, "student_profile", None)
        if not profile:
            return Response(
                {"detail": "No student profile associated with this account."},
                status=status.HTTP_403_FORBIDDEN,
            )

        now = timezone.now()
        unread_qs = (
            Notification.objects.filter(
                recipient=profile,
                is_read=False,
                is_active=True,
            )
            .filter(Q(expires_at__isnull=True) | Q(expires_at__gt=now))
        )

        updated_count = unread_qs.update(is_read=True, updated_at=now)

        return Response(
            {
                "success": True,
                "message": f"{updated_count} notification(s) marked as read.",
                "unread_count": 0,
                "updated_count": updated_count,
            },
            status=status.HTTP_200_OK,
        )


class NotificationUnreadCountView(APIView):
    """
    GET /api/notifications/unread-count/
    Returns the total unread notification count for the authenticated student.
    Used by TopNav notification badge.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = getattr(request.user, "student_profile", None)
        if not profile:
            return Response({"unread_count": 0}, status=status.HTTP_200_OK)

        now = timezone.now()
        unread_count = (
            Notification.objects.filter(
                recipient=profile,
                is_read=False,
                is_active=True,
            )
            .filter(Q(expires_at__isnull=True) | Q(expires_at__gt=now))
            .count()
        )

        return Response(
            {"unread_count": unread_count},
            status=status.HTTP_200_OK,
        )
