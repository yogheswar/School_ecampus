from django.urls import path
from .views import StudentSubjectsListView, StudentSubjectDetailView

urlpatterns = [
    path("subjects/", StudentSubjectsListView.as_view(), name="student_subjects_list"),
    path("subjects/<int:pk>/", StudentSubjectDetailView.as_view(), name="student_subject_detail"),
]
