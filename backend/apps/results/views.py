from collections import defaultdict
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
    
    # Check if exact match or contains token
    if cn in high_school_classes:
        return True
        
    for token in cn.replace("-", " ").replace("_", " ").split():
        if token in high_school_classes:
            return True
            
    return False


class StudentResultsView(APIView):
    """
    GET /api/results/me/
    Returns published academic results for the currently authenticated student
    grouped by examination type (UNIT_TEST, QUARTERLY, HALF_YEARLY, ANNUAL).

    Class-Level Practical Rule:
      - Classes 9 to 12 (IX-XII): show_practical_column = True
      - Classes LKG to 8th (I-VIII): show_practical_column = False (practical column hidden)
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

        results = Result.objects.filter(
            student=profile,
            published=True,
        ).order_by("exam_type", "id")

        exam_types_order = [
            ("UNIT_TEST", "Unit Test"),
            ("QUARTERLY", "Quarterly Examination"),
            ("HALF_YEARLY", "Half-Yearly Examination"),
            ("ANNUAL", "Annual Examination"),
        ]

        # Group results by exam_type
        grouped_results = defaultdict(list)
        for r in results:
            grouped_results[r.exam_type].append(r)

        results_by_exam = {}
        available_exam_types = []

        def compute_overall_grade(pct):
            if pct >= 90:
                return "A+"
            elif pct >= 80:
                return "A"
            elif pct >= 70:
                return "B+"
            elif pct >= 60:
                return "B"
            elif pct >= 50:
                return "C"
            elif pct >= 40:
                return "D"
            else:
                return "F"

        for code, label in exam_types_order:
            item_list = grouped_results.get(code, [])
            if item_list:
                available_exam_types.append(code)

                serialized_items = ResultDetailSerializer(item_list, many=True).data

                # If class is NOT practical eligible (LKG-8th), override has_practical in serialized items
                if not show_practical_column:
                    for item in serialized_items:
                        item["has_practical"] = False
                        item["practical"] = None

                total_obtained = sum(r.get_total_obtained for r in item_list)
                total_max = sum(r.get_total_max for r in item_list)
                overall_pct = round((total_obtained / total_max * 100), 2) if total_max > 0 else 0.0
                all_passed = all(r.result_status == Result.ResultStatus.PASS for r in item_list)
                overall_status = "PASS" if all_passed else "FAIL"
                overall_grade = compute_overall_grade(overall_pct)

                latest_pub = max((r.published_at for r in item_list if r.published_at), default=None)
                pub_date_str = latest_pub.strftime("%d-%b-%Y") if latest_pub else "-"

                results_by_exam[code] = {
                    "exam_code": code,
                    "exam_title": label,
                    "academic_year": profile.academic_year or "2026-2027",
                    "published_date": pub_date_str,
                    "summary": {
                        "total_marks_obtained": round(total_obtained, 2),
                        "total_maximum_marks": round(total_max, 2),
                        "display_total": f"{total_obtained:g} / {total_max:g}",
                        "percentage": overall_pct,
                        "grade": overall_grade,
                        "overall_result": overall_status,
                    },
                    "subjects": serialized_items,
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
