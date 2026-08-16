from django.contrib import admin
from .models import Result


@admin.register(Result)
class ResultAdmin(admin.ModelAdmin):
    """Admin for Result model."""

    list_display = [
        "student",
        "exam_type",
        "subject",
        "has_practical",
        "theory_marks",
        "theory_max_marks",
        "practical_marks",
        "practical_max_marks",
        "grade",
        "result_status",
        "published",
        "academic_year",
    ]
    list_filter = [
        "exam_type",
        "has_practical",
        "result_status",
        "published",
        "academic_year",
        "student__class_name",
    ]
    search_fields = [
        "student__user__admission_number",
        "student__user__first_name",
        "student__user__last_name",
        "subject",
    ]
    autocomplete_fields = ["student"]
    readonly_fields = ["published_at", "created_at", "updated_at"]
    ordering = ["-academic_year", "exam_type", "subject"]

    fieldsets = (
        (
            "Result Information",
            {
                "fields": (
                    "student",
                    "academic_year",
                    "exam_type",
                    "subject",
                ),
            },
        ),
        (
            "Marks & Practical Details",
            {
                "fields": (
                    "has_practical",
                    "theory_marks",
                    "theory_max_marks",
                    "practical_marks",
                    "practical_max_marks",
                ),
            },
        ),
        (
            "Academic Result & Feedback",
            {
                "fields": (
                    "grade",
                    "result_status",
                    "remarks",
                ),
            },
        ),
        (
            "Publication Status",
            {
                "fields": (
                    "published",
                    "published_at",
                    "created_at",
                    "updated_at",
                ),
            },
        ),
    )
