from django.urls import path
from .views import StudentResultsView, ResultDetailView

urlpatterns = [
    path("", StudentResultsView.as_view(), name="student_results_root"),
    path("me/", StudentResultsView.as_view(), name="student_results_me"),
    path("<int:pk>/", ResultDetailView.as_view(), name="student_result_detail"),
]
