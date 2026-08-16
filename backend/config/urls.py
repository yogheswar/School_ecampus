from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from apps.accounts.views import (
    StudentMeProfileView,
    StudentAttendanceView,
    StudentTimetableView,
    StudentDashboardView,
)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("apps.accounts.urls")),
    path("api/dashboard/", StudentDashboardView.as_view(), name="student_dashboard"),
    path("api/students/me/", StudentMeProfileView.as_view(), name="student_me_profile"),
    path("api/attendance/me/", StudentAttendanceView.as_view(), name="student_attendance_me"),
    path("api/timetable/me/", StudentTimetableView.as_view(), name="student_timetable_me"),
    path("api/results/", include("apps.results.urls")),
    path("api/announcements/", include("apps.announcements.urls")),
    path("api/materials/", include("apps.materials.urls")),
    path("api/notifications/", include("apps.notifications.urls")),
]

# Serve media files during development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
