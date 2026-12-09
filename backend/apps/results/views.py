from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from apps.accounts.permissions import IsStudent
from apps.accounts.models import StudentProfile
from .models import Result
from .serializers import ResultDetailSerializer


def is_practical_eligible_class(class_name):
    """
    Determines if a class supports practical examinations.
    Classes LKG through 8th (1-8, I-VIII) do NOT have practicals.
    Classes 9th through 12th (9-12, IX-XII) DO have practicals.
    """
    if not class_name:
        return False
    cn = str(class_name).upper().strip()
    high_school_classes = {"9", "10", "11", "12", "IX", "X", "XI", "XII"}

    if cn in high_school_classes:
        return True

    for token in cn.replace("-", " ").replace("_", " ").split():
        if token in high_school_classes:
            return True

    return False


class StudentResultsView(APIView):
    """
    GET /api/results/me/ or GET /api/results/
    Returns published academic results for the currently authenticated student
    grouped by examination type (UNIT_TEST, QUARTERLY, HALF_YEARLY, ANNUAL).
    Supports ?exam_type= query parameter filtering.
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

        show_practical_column = is_practical_eligible_class(profile.class_name)

        exam_type_filter = request.query_params.get("exam_type")

        results_qs = Result.objects.filter(
            student=profile,
            published=True,
        ).prefetch_related("subjects").order_by("exam_type", "id")

        if exam_type_filter:
            results_qs = results_qs.filter(exam_type=exam_type_filter.upper())

        exam_types_order = [
            ("UNIT_TEST", "Unit Test"),
            ("QUARTERLY", "Quarterly Examination"),
            ("HALF_YEARLY", "Half-Yearly Examination"),
            ("ANNUAL", "Annual Examination"),
        ]

        # Map results by exam_type
        results_by_exam = {}
        available_exam_types = []

        # Find result for each exam type
        for code, label in exam_types_order:
            res_obj = results_qs.filter(exam_type=code).first()
            if res_obj:
                available_exam_types.append(code)
                serialized = ResultDetailSerializer(res_obj).data

                # Format published_date cleanly
                pub_date_str = res_obj.published_date.strftime("%d-%b-%Y") if res_obj.published_date else "-"

                results_by_exam[code] = {
                    "id": res_obj.id,
                    "exam_code": code,
                    "exam_title": res_obj.exam_name or label,
                    "academic_year": res_obj.academic_year or profile.academic_year or "2026-2027",
                    "published_date": pub_date_str,
                    "summary": {
                        "total_marks_obtained": float(res_obj.total_marks_obtained),
                        "total_maximum_marks": float(res_obj.total_maximum_marks),
                        "display_total": res_obj.display_total,
                        "percentage": float(res_obj.percentage),
                        "grade": res_obj.final_grade or "-",
                        "overall_result": res_obj.final_status,
                    },
                    "subjects": serialized["subjects"],
                }

        return Response(
            {
                "success": True,
                "student": {
                    "full_name": request.user.full_name,
                    "admission_number": request.user.admission_number,
                    "class_name": profile.class_name or "-",
                    "section": profile.section or "-",
                    "academic_year": profile.academic_year or "2026-2027",
                },
                "show_practical_column": show_practical_column,
                "available_exam_types": available_exam_types,
                "results_by_exam": results_by_exam,
            },
            status=status.HTTP_200_OK,
        )


class ResultDetailView(APIView):
    """
    GET /api/results/<id>/
    Returns the specific examination result only if it belongs to the authenticated student.
    Enforces strict student isolation.
    """
    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request, pk, *args, **kwargs):
        try:
            profile = request.user.student_profile
        except StudentProfile.DoesNotExist:
            return Response(
                {"success": False, "detail": "Student profile record not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            result_obj = Result.objects.prefetch_related("subjects").get(
                pk=pk,
                student=profile,
                published=True,
            )
        except Result.DoesNotExist:
            return Response(
                {"success": False, "detail": "Examination result not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = ResultDetailSerializer(result_obj)
        return Response({"success": True, "result": serializer.data}, status=status.HTTP_200_OK)
