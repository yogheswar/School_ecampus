from django.urls import path
from .views import StudentResultsView

urlpatterns = [
    path("me/", StudentResultsView.as_view(), name="student_results_me"),
]
