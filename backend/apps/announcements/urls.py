from django.urls import path
from .views import StudentAnnouncementsView

urlpatterns = [
    path("", StudentAnnouncementsView.as_view(), name="student_announcements"),
]
