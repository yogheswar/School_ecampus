from rest_framework import serializers
from .models import Result


class ResultDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for subject Result objects supporting both
    Theory-Only and Theory + Practical subjects.
    """

    theory = serializers.SerializerMethodField()
    practical = serializers.SerializerMethodField()
    total = serializers.SerializerMethodField()
    percentage = serializers.SerializerMethodField()
    result = serializers.CharField(source="result_status", read_only=True)
    exam_type_display = serializers.CharField(source="get_exam_type_display", read_only=True)

    class Meta:
        model = Result
        fields = [
            "id",
            "academic_year",
            "exam_type",
            "exam_type_display",
            "subject",
            "has_practical",
            "theory",
            "practical",
            "total",
            "percentage",
            "grade",
            "result",
            "remarks",
            "published",
            "published_at",
        ]

    def get_theory(self, obj):
        if obj.theory_marks is not None and obj.theory_max_marks is not None:
            obt = float(obj.theory_marks)
            mx = float(obj.theory_max_marks)
            return {
                "marks": obt,
                "max_marks": mx,
                "display": f"{obt:g} / {mx:g}",
            }
        return None

    def get_practical(self, obj):
        if obj.has_practical and obj.practical_marks is not None and obj.practical_max_marks is not None:
            obt = float(obj.practical_marks)
            mx = float(obj.practical_max_marks)
            return {
                "marks": obt,
                "max_marks": mx,
                "display": f"{obt:g} / {mx:g}",
            }
        return None

    def get_total(self, obj):
        obt = obj.get_total_obtained
        mx = obj.get_total_max
        return {
            "marks": obt,
            "max_marks": mx,
            "display": f"{obt:g} / {mx:g}",
        }

    def get_percentage(self, obj):
        return obj.calculate_percentage()
