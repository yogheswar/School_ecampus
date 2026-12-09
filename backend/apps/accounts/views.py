from collections import defaultdict
import datetime
from django.db import models
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError, InvalidToken
from rest_framework_simplejwt.views import TokenRefreshView as BaseTokenRefreshView

from django.contrib.auth.models import update_last_login
from .models import StudentProfile, Attendance, TimetableEntry
from .serializers import (
    LoginSerializer,
    UserMeSerializer,
    LogoutSerializer,
    StudentProfileDetailSerializer,
    ChangePasswordSerializer,
)
from .permissions import IsStudent


def _get_tokens_for_user(user):
    """Generate a new JWT token pair for the given user."""
    refresh = RefreshToken.for_user(user)
    return {
        "refresh": str(refresh),
        "access": str(refresh.access_token),
    }


# ---------------------------------------------------------------------------
# POST /api/auth/login/
# ---------------------------------------------------------------------------
class LoginView(APIView):
    """
    Authenticate a student using admission_number + password.

    Returns JWT access/refresh tokens and basic user information.
    Password is NEVER included in any response.
    """

    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = LoginSerializer(
            data=request.data, context={"request": request}
        )

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "detail": _first_error(serializer.errors),
                    "errors": serializer.errors,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = serializer.validated_data["user"]
        update_last_login(None, user)
        tokens = _get_tokens_for_user(user)
        user_data = UserMeSerializer(user, context={"request": request}).data

        return Response(
            {
                "success": True,
                "access": tokens["access"],
                "refresh": tokens["refresh"],
                "user": user_data,
            },
            status=status.HTTP_200_OK,
        )


# ---------------------------------------------------------------------------
# POST /api/auth/change-password/
# ---------------------------------------------------------------------------
class ChangePasswordView(APIView):
    """
    Change the authenticated user's password.
    Requires current password verification and confirmation match.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        serializer = ChangePasswordSerializer(
            data=request.data, context={"request": request}
        )

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "detail": _first_error(serializer.errors),
                    "errors": serializer.errors,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = request.user
        new_password = serializer.validated_data["new_password"]
        user.set_password(new_password)
        user.save()

        return Response(
            {
                "success": True,
                "detail": "Password changed successfully.",
            },
            status=status.HTTP_200_OK,
        )



# ---------------------------------------------------------------------------
# GET /api/auth/me/
# ---------------------------------------------------------------------------
class MeView(APIView):
    """
    Return the currently authenticated user's profile.

    The user is determined from the JWT token in the Authorization header —
    never from a URL parameter or request body sent by the client.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        serializer = UserMeSerializer(request.user, context={"request": request})
        return Response(
            {"success": True, "user": serializer.data},
            status=status.HTTP_200_OK,
        )


# ---------------------------------------------------------------------------
# POST /api/auth/logout/
# ---------------------------------------------------------------------------
class LogoutView(APIView):
    """
    Blacklist the provided refresh token to invalidate the session.

    The frontend should also clear tokens from storage.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        serializer = LogoutSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "detail": _first_error(serializer.errors),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            refresh_token = serializer.validated_data["refresh"]
            token = RefreshToken(refresh_token)
            token.blacklist()
        except (TokenError, InvalidToken):
            # Token may already be blacklisted or invalid — still a clean logout
            pass

        return Response(
            {"success": True, "detail": "Logged out successfully."},
            status=status.HTTP_200_OK,
        )


# ---------------------------------------------------------------------------
# POST /api/auth/refresh/
# ---------------------------------------------------------------------------
class TokenRefreshView(BaseTokenRefreshView):
    """
    Refresh the access token using a valid refresh token.
    Inherits from SimpleJWT's TokenRefreshView with consistent response format.
    """

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        try:
            serializer.is_valid(raise_exception=True)
        except TokenError as e:
            raise InvalidToken(e.args[0])

        return Response(
            {
                "success": True,
                "access": serializer.validated_data["access"],
                "refresh": serializer.validated_data.get("refresh", ""),
            },
            status=status.HTTP_200_OK,
        )


# ---------------------------------------------------------------------------
# GET /api/students/me/
# ---------------------------------------------------------------------------
class StudentMeProfileView(APIView):
    """
    GET /api/students/me/
    Returns the profile of the currently authenticated student.
    Determined securely from request.user (JWT context).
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

        serializer = StudentProfileDetailSerializer(
            profile, context={"request": request}
        )
        return Response(
            {
                "success": True,
                "student": serializer.data,
            },
            status=status.HTTP_200_OK,
        )


# ---------------------------------------------------------------------------
# GET /api/attendance/me/
# ---------------------------------------------------------------------------
class StudentAttendanceView(APIView):
    """
    GET /api/attendance/me/
    Returns attendance summary, date range, monthly breakdown,
    and daily attendance records for the currently authenticated student.
    Identified strictly via request.user (JWT context).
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

        records = Attendance.objects.filter(student=profile).order_by("-date")

        # Summary Counters
        present_days = records.filter(status=Attendance.Status.PRESENT).count()
        absent_days = records.filter(status=Attendance.Status.ABSENT).count()
        leave_days = records.filter(status=Attendance.Status.LEAVE).count()
        holiday_days = records.filter(status=Attendance.Status.HOLIDAY).count()

        working_days = present_days + absent_days + leave_days
        total_eval = present_days + absent_days
        attendance_percentage = (
            round((present_days / total_eval * 100), 1) if total_eval > 0 else 100.0
        )

        # Date Range
        min_date = records.aggregate(models.Min("date"))["date__min"]
        max_date = records.aggregate(models.Max("date"))["date__max"]
        opening_date = min_date.strftime("%Y-%m-%d") if min_date else "2026-06-01"
        closing_date = max_date.strftime("%Y-%m-%d") if max_date else "2027-03-31"

        # Monthly breakdown & daily list
        monthly_map = defaultdict(
            lambda: {"present": 0, "absent": 0, "leave": 0, "holiday": 0}
        )
        daily_list = []

        for r in records:
            m_key = r.date.strftime("%B %Y")
            if r.status == Attendance.Status.PRESENT:
                monthly_map[m_key]["present"] += 1
            elif r.status == Attendance.Status.ABSENT:
                monthly_map[m_key]["absent"] += 1
            elif r.status == Attendance.Status.LEAVE:
                monthly_map[m_key]["leave"] += 1
            elif r.status == Attendance.Status.HOLIDAY:
                monthly_map[m_key]["holiday"] += 1

            daily_list.append(
                {
                    "id": r.id,
                    "date": r.date.strftime("%Y-%m-%d"),
                    "formatted_date": r.date.strftime("%d-%b-%Y"),
                    "day_name": r.date.strftime("%A"),
                    "description": r.description or "-",
                    "status": r.status,
                }
            )

        monthly_attendance = []
        for m_name, counts in monthly_map.items():
            p = counts["present"]
            a = counts["absent"]
            l = counts["leave"]
            w = p + a + l
            eval_total = p + a
            pct = round((p / eval_total * 100), 1) if eval_total > 0 else 100.0
            monthly_attendance.append(
                {
                    "month_name": m_name,
                    "working_days": w,
                    "present": p,
                    "absent": a,
                    "leave": l,
                    "attendance_percentage": pct,
                }
            )

        return Response(
            {
                "success": True,
                "academic_year": profile.academic_year or "2026-2027",
                "summary": {
                    "present_days": present_days,
                    "absent_days": absent_days,
                    "leave_days": leave_days,
                    "holiday_days": holiday_days,
                    "working_days": working_days,
                    "attendance_percentage": attendance_percentage,
                },
                "date_range": {
                    "opening_date": opening_date,
                    "closing_date": closing_date,
                },
                "monthly_attendance": monthly_attendance,
                "daily_attendance": daily_list,
            },
            status=status.HTTP_200_OK,
        )


# ---------------------------------------------------------------------------
# GET /api/timetable/me/
# ---------------------------------------------------------------------------
class StudentTimetableView(APIView):
    """
    GET /api/timetable/me/
    Returns the daily and weekly timetable for the currently authenticated student
    based on their class_name, section, and academic_year.
    Identified strictly via request.user (JWT context).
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

        class_name = profile.class_name
        section = profile.section
        academic_year = profile.academic_year or "2026-2027"

        if not class_name or not section:
            return Response(
                {
                    "success": True,
                    "academic_year": academic_year,
                    "class_name": class_name or "-",
                    "section": section or "-",
                    "today": {
                        "day_name": datetime.date.today().strftime("%A").upper(),
                        "formatted_date": datetime.date.today().strftime("%A, %d %B %Y"),
                        "periods": [],
                    },
                    "weekly_timetable": {
                        "MONDAY": [],
                        "TUESDAY": [],
                        "WEDNESDAY": [],
                        "THURSDAY": [],
                        "FRIDAY": [],
                        "SATURDAY": [],
                    },
                },
                status=status.HTTP_200_OK,
            )

        entries = TimetableEntry.objects.filter(
            class_name__iexact=class_name,
            section__iexact=section,
            academic_year=academic_year,
            is_active=True,
        ).order_by("day_of_week", "period_number")

        days_order = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"]
        weekly_timetable = {day: [] for day in days_order}

        for entry in entries:
            d_key = entry.day_of_week.upper()
            if d_key in weekly_timetable:
                weekly_timetable[d_key].append(
                    {
                        "id": entry.id,
                        "period_number": entry.period_number,
                        "subject": entry.subject,
                        "teacher": entry.teacher,
                        "room_number": entry.room_number,
                        "start_time": entry.start_time.strftime("%H:%M"),
                        "end_time": entry.end_time.strftime("%H:%M"),
                        "time_slot": f"{entry.start_time.strftime('%H:%M')} - {entry.end_time.strftime('%H:%M')}",
                    }
                )

        # Today's Timetable Detection
        today_dt = datetime.date.today()
        today_day_name = today_dt.strftime("%A").upper()
        formatted_today_date = today_dt.strftime("%A, %d %B %Y")
        today_periods = weekly_timetable.get(today_day_name, [])

        return Response(
            {
                "success": True,
                "academic_year": academic_year,
                "class_name": class_name,
                "section": section,
                "today": {
                    "day_name": today_day_name,
                    "formatted_date": formatted_today_date,
                    "periods": today_periods,
                },
                "weekly_timetable": weekly_timetable,
            },
            status=status.HTTP_200_OK,
        )


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _first_error(errors):
    """Extract the first readable error message from serializer errors."""
    for field, messages in errors.items():
        if isinstance(messages, list) and messages:
            return str(messages[0])
        if isinstance(messages, str):
            return messages
    return "An error occurred. Please try again."


# ---------------------------------------------------------------------------
# GET /api/dashboard/
# ---------------------------------------------------------------------------
class StudentDashboardView(APIView):
    """
    GET /api/dashboard/
    Unified, database-driven overview for the currently authenticated student.
    Identity is strictly resolved from JWT (request.user.student_profile).
    """

    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request, *args, **kwargs):
        from django.utils import timezone
        from apps.results.models import Result
        from apps.announcements.models import Announcement
        from apps.materials.models import StudyMaterial
        from apps.notifications.models import Notification

        try:
            profile = request.user.student_profile
        except StudentProfile.DoesNotExist:
            return Response(
                {"success": False, "detail": "Student profile record not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        user = request.user
        class_name = (profile.class_name or "").strip()
        section = (profile.section or "").strip()
        academic_year = profile.academic_year or "2026-2027"

        # 1. Student Identity Header Info
        student_info = {
            "name": user.full_name,
            "first_name": user.first_name or user.admission_number,
            "admission_number": user.admission_number,
            "class_name": class_name or "-",
            "section": section or "-",
            "academic_year": academic_year,
        }

        # 2. Attendance Summary
        att_qs = Attendance.objects.filter(student=profile)
        present_days = att_qs.filter(status=Attendance.Status.PRESENT).count()
        absent_days = att_qs.filter(status=Attendance.Status.ABSENT).count()
        leave_days = att_qs.filter(status=Attendance.Status.LEAVE).count()
        total_eval = present_days + absent_days
        att_pct = round((present_days / total_eval * 100), 1) if total_eval > 0 else 0.0

        attendance_summary = {
            "percentage": att_pct,
            "present_days": present_days,
            "absent_days": absent_days,
            "leave_days": leave_days,
            "working_days": present_days + absent_days + leave_days,
            "has_data": att_qs.exists(),
        }

        # 3. Today's Timetable Schedule
        today_dt = datetime.date.today()
        today_day_name = today_dt.strftime("%A").upper()
        formatted_today_date = today_dt.strftime("%A, %d %B %Y")

        today_periods = []
        if class_name and section:
            entries = TimetableEntry.objects.filter(
                class_name__iexact=class_name,
                section__iexact=section,
                academic_year=academic_year,
                day_of_week=today_day_name,
                is_active=True,
            ).order_by("period_number")

            for entry in entries:
                today_periods.append(
                    {
                        "id": entry.id,
                        "period_number": entry.period_number,
                        "subject": entry.subject,
                        "teacher": entry.teacher or "Not Assigned",
                        "room_number": entry.room_number or "-",
                        "start_time": entry.start_time.strftime("%H:%M"),
                        "end_time": entry.end_time.strftime("%H:%M"),
                        "time_slot": f"{entry.start_time.strftime('%H:%M')} - {entry.end_time.strftime('%H:%M')}",
                    }
                )

        today_schedule = {
            "day_name": today_day_name,
            "formatted_date": formatted_today_date,
            "period_count": len(today_periods),
            "periods": today_periods,
        }

        # 4. Latest Academic Result Summary
        latest_result_summary = None
        latest_res = Result.objects.filter(student=profile, published=True).order_by("-published_date", "-id").first()
        if latest_res:
            pub_date_str = latest_res.published_date.strftime("%d-%b-%Y") if latest_res.published_date else "-"
            latest_result_summary = {
                "exam_code": latest_res.exam_type,
                "exam_title": latest_res.exam_name or latest_res.get_exam_type_display(),
                "academic_year": latest_res.academic_year or academic_year,
                "published_date": pub_date_str,
                "percentage": float(latest_res.percentage),
                "grade": latest_res.final_grade or "-",
                "overall_result": latest_res.final_status,
                "display_total": latest_res.display_total,
                "total_marks_obtained": float(latest_res.total_marks_obtained),
                "total_maximum_marks": float(latest_res.total_maximum_marks),
                "subject_count": latest_res.subjects.count(),
            }

        # 5. Recent Announcements (Targeted & Active)
        now = timezone.now()
        ann_q_school = models.Q(target_type=Announcement.TargetType.SCHOOL_WIDE)
        ann_q_class = models.Q(target_type=Announcement.TargetType.CLASS, target_class__iexact=class_name)
        ann_q_sec = models.Q(
            target_type=Announcement.TargetType.SECTION,
            target_class__iexact=class_name,
            target_section__iexact=section,
        )

        ann_qs = (
            Announcement.objects.filter(is_published=True)
            .filter(ann_q_school | ann_q_class | ann_q_sec)
            .order_by("-published_at", "-id")
        )
        valid_ann_ids = [obj.id for obj in ann_qs if obj.expires_at > now][:3]
        recent_announcements = []
        for a in Announcement.objects.filter(id__in=valid_ann_ids).order_by("-published_at"):
            desc_prev = (a.description[:120] + "...") if len(a.description) > 120 else a.description
            recent_announcements.append(
                {
                    "id": a.id,
                    "title": a.title,
                    "description_preview": desc_prev,
                    "target_badge": a.get_target_badge(),
                    "published_by": a.published_by,
                    "published_at_formatted": a.published_at.strftime("%d-%b-%Y"),
                    "event_date_formatted": a.event_date.strftime("%d-%b-%Y") if a.event_date else None,
                    "venue": a.venue,
                }
            )

        # 6. Recent Study Materials
        recent_study_materials = []
        if class_name:
            materials_qs = (
                StudyMaterial.objects.filter(
                    subject__class_name__iexact=class_name,
                    is_published=True,
                )
                .select_related("subject")
                .order_by("-created_at")[:4]
            )
            for m in materials_qs:
                recent_study_materials.append(
                    {
                        "id": m.id,
                        "subject_id": m.subject_id,
                        "subject_name": m.subject.name,
                        "category": m.category,
                        "category_display": m.get_category_display(),
                        "title": m.title,
                        "chapter_or_unit": m.chapter_or_unit or "",
                        "created_at_formatted": m.created_at.strftime("%d-%b-%Y"),
                        "destination_url": f"/student/materials?subject={m.subject_id}&category={m.category}",
                    }
                )

        # 7. Recent Notifications & Unread Count
        notif_qs = (
            Notification.objects.filter(recipient=profile, is_active=True)
            .filter(models.Q(expires_at__isnull=True) | models.Q(expires_at__gt=now))
            .order_by("-created_at")
        )
        unread_notif_count = notif_qs.filter(is_read=False).count()
        recent_notifications = []
        for n in notif_qs[:4]:
            msg_prev = (n.message[:100] + "...") if len(n.message) > 100 else n.message
            recent_notifications.append(
                {
                    "id": n.id,
                    "notification_type": n.notification_type,
                    "notification_type_display": n.get_notification_type_display(),
                    "title": n.title,
                    "message_preview": msg_prev,
                    "is_read": n.is_read,
                    "created_at_formatted": n.created_at.strftime("%d-%b-%Y • %I:%M %p"),
                    "related_url": n.related_url,
                }
            )

        return Response(
            {
                "success": True,
                "student": student_info,
                "attendance": attendance_summary,
                "today_schedule": today_schedule,
                "latest_result": latest_result_summary,
                "recent_announcements": recent_announcements,
                "recent_study_materials": recent_study_materials,
                "recent_notifications": recent_notifications,
                "unread_notification_count": unread_notif_count,
            },
            status=status.HTTP_200_OK,
        )

