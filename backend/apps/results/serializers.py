from rest_framework import serializers
from .models import Result, ResultSubject


class ResultSubjectSerializer(serializers.ModelSerializer):
    """
    Serializer for individual subject marks and evaluation.
    """
    theory = serializers.SerializerMethodField()
    practical = serializers.SerializerMethodField()
    total = serializers.SerializerMethodField()
    display_total = serializers.SerializerMethodField()
    result = serializers.CharField(source="status", read_only=True)

    class Meta:
        model = ResultSubject
        fields = [
            "id",
            "subject",
            "marks_obtained",
            "maximum_marks",
            "has_practical",
            "theory",
            "practical",
            "total",
            "display_total",
            "percentage",
            "grade",
            "result",
            "remarks",
        ]

    def get_theory(self, obj):
        obt = float(obj.theory_marks) if obj.theory_marks is not None else float(obj.marks_obtained or 0.0)
        mx = float(obj.theory_max_marks) if obj.theory_max_marks is not None else float(obj.maximum_marks or 100.0)
        return {
            "theory_marks": obt,
            "theory_max_marks": mx,
            "marks": obt,
            "max_marks": mx,
            "display": f"{obt:g} / {mx:g}",
        }

    def get_practical(self, obj):
        if obj.has_practical and obj.practical_marks is not None and obj.practical_max_marks is not None:
            obt = float(obj.practical_marks)
            mx = float(obj.practical_max_marks)
            return {
                "practical_marks": obt,
                "practical_max_marks": mx,
                "marks": obt,
                "max_marks": mx,
                "display": f"{obt:g} / {mx:g}",
            }
        return None

    def get_total(self, obj):
        obt = float(obj.marks_obtained or 0.0)
        mx = float(obj.maximum_marks or 0.0)
        return {
            "marks": obt,
            "max_marks": mx,
            "display": f"{obt:g} / {mx:g}",
        }

    def get_display_total(self, obj):
        return obj.display_total


class ResultDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for complete parent Examination Result.
    """
    subjects = ResultSubjectSerializer(many=True, read_only=True)
    exam_type_display = serializers.CharField(source="get_exam_type_display", read_only=True)
    display_total = serializers.ReadOnlyField()

    class Meta:
        model = Result
        fields = [
            "id",
            "academic_year",
            "exam_name",
            "exam_type",
            "exam_type_display",
            "published_date",
            "final_status",
            "final_grade",
            "total_marks_obtained",
            "total_maximum_marks",
            "display_total",
            "percentage",
            "remarks",
            "published",
            "published_at",
            "subjects",
        ]
