from django.contrib import admin
from .models import Subject, StudyMaterial


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = [
        "name",
        "code",
        "class_name",
        "icon",
        "academic_year",
        "is_active",
        "created_at",
    ]
    list_filter = ["class_name", "academic_year", "is_active"]
    search_fields = ["name", "code", "description", "class_name"]
    ordering = ["class_name", "name"]


@admin.register(StudyMaterial)
class StudyMaterialAdmin(admin.ModelAdmin):
    list_display = [
        "title",
        "subject",
        "category",
        "chapter_or_unit",
        "target_section",
        "is_published",
        "academic_year",
        "created_at",
    ]
    list_filter = [
        "category",
        "subject__class_name",
        "subject",
        "is_published",
        "academic_year",
    ]
    search_fields = [
        "title",
        "description",
        "chapter_or_unit",
        "subject__name",
        "subject__class_name",
    ]
    ordering = ["-created_at", "-id"]
    raw_id_fields = ["subject"]
