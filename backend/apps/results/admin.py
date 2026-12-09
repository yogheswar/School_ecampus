from django.contrib import admin
from .models import Result, ResultSubject


class ResultSubjectInline(admin.TabularInline):
    """
    Subject-wise tabular inline for entering and editing student marks.
    """
    model = ResultSubject
    extra = 4
    fields = [
        "subject",
        "marks_obtained",
        "maximum_marks",
        "percentage",
        "grade",
        "status",
        "remarks",
        "order",
    ]
    readonly_fields = ["percentage"]
    ordering = ["order", "id"]


@admin.register(Result)
class ResultAdmin(admin.ModelAdmin):
    """
    Admin for Result model.
    Allows manual creation, calculation, and editing of student examination results.
    """

    inlines = [ResultSubjectInline]

    list_display = [
        "student",
        "exam_name",
        "exam_type",
        "academic_year",
        "published_date",
        "total_marks_obtained",
        "total_maximum_marks",
        "percentage",
        "final_grade",
        "final_status",
        "published",
    ]
    list_filter = [
        "exam_type",
        "academic_year",
        "final_status",
        "published",
        "student__class_name",
        "student__section",
    ]
    search_fields = [
        "student__user__admission_number",
        "student__user__first_name",
        "student__user__last_name",
        "exam_name",
        "academic_year",
    ]
    autocomplete_fields = ["student"]
    readonly_fields = [
        "total_marks_obtained",
        "total_maximum_marks",
        "percentage",
        "published_at",
        "created_at",
        "updated_at",
    ]
    ordering = ["-academic_year", "exam_type", "student"]

    fieldsets = (
        (
            "Student Information",
            {
                "fields": (
                    "student",
                ),
            },
        ),
        (
            "Examination Information",
            {
                "fields": (
                    "exam_name",
                    "exam_type",
                    "academic_year",
                    "published_date",
                ),
            },
        ),
        (
            "Final Evaluation & Summary",
            {
                "fields": (
                    "final_status",
                    "final_grade",
                    "total_marks_obtained",
                    "total_maximum_marks",
                    "percentage",
                    "remarks",
                ),
                "description": "Calculated automatically from subject entries upon saving, or can be overridden.",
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

    def save_related(self, request, form, formsets, change):
        """
        After inlines (ResultSubject entries) are saved, recalculate
        overall total marks, percentage, grade and pass status.
        """
        super().save_related(request, form, formsets, change)
        instance = form.instance
        instance.calculate_totals()
        instance.save()


@admin.register(ResultSubject)
class ResultSubjectAdmin(admin.ModelAdmin):
    """
    Direct admin access to subject results for advanced filtering/search.
    """
    list_display = [
        "result",
        "subject",
        "marks_obtained",
        "maximum_marks",
        "percentage",
        "grade",
        "status",
        "remarks",
    ]
    list_filter = [
        "result__exam_type",
        "result__academic_year",
        "status",
        "subject",
    ]
    search_fields = [
        "subject",
        "result__student__user__admission_number",
        "result__student__user__first_name",
        "result__student__user__last_name",
    ]
    readonly_fields = ["percentage"]
