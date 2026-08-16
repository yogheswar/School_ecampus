from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, StudentProfile, StudentFamilyDetails, Attendance, TimetableEntry


@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    """Admin for CustomUser model."""

    model = CustomUser
    list_display = [
        "admission_number",
        "full_name",
        "role",
        "is_active",
        "is_staff",
        "date_joined",
    ]
    list_filter = ["role", "is_active", "is_staff"]
    search_fields = ["admission_number", "first_name", "last_name", "email"]
    ordering = ["admission_number"]

    fieldsets = (
        (None, {"fields": ("admission_number", "password")}),
        (
            "Personal Info",
            {"fields": ("first_name", "last_name", "email")},
        ),
        (
            "Role & Status",
            {"fields": ("role", "is_active", "is_staff", "is_superuser")},
        ),
        (
            "Permissions",
            {
                "fields": ("groups", "user_permissions"),
                "classes": ("collapse",),
            },
        ),
        ("Dates", {"fields": ("last_login", "date_joined")}),
    )

    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": (
                    "admission_number",
                    "first_name",
                    "last_name",
                    "email",
                    "role",
                    "password1",
                    "password2",
                    "is_active",
                    "is_staff",
                ),
            },
        ),
    )

    # Override default username_field
    readonly_fields = ["last_login", "date_joined"]


class StudentFamilyDetailsInline(admin.StackedInline):
    model = StudentFamilyDetails
    can_delete = False
    verbose_name_plural = "Family Details"


@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    """Admin for StudentProfile model."""

    list_display = ["user", "student_id", "class_name", "section", "academic_year", "created_at"]
    search_fields = ["user__admission_number", "user__first_name", "user__last_name", "student_id"]
    raw_id_fields = ["user"]
    readonly_fields = ["created_at", "updated_at"]
    inlines = [StudentFamilyDetailsInline]


@admin.register(StudentFamilyDetails)
class StudentFamilyDetailsAdmin(admin.ModelAdmin):
    """Admin for StudentFamilyDetails model."""

    list_display = ["profile", "father_name", "mother_name", "father_mobile", "parent_email"]
    search_fields = ["profile__user__admission_number", "father_name", "mother_name"]
    raw_id_fields = ["profile"]


@admin.register(Attendance)
class AttendanceAdmin(admin.ModelAdmin):
    """Admin for Attendance model."""

    list_display = ["student", "date", "status", "description"]
    list_filter = ["status", "date"]
    search_fields = ["student__user__admission_number", "student__user__first_name", "description"]
    raw_id_fields = ["student"]
    ordering = ["-date"]


@admin.register(TimetableEntry)
class TimetableEntryAdmin(admin.ModelAdmin):
    """Admin for TimetableEntry model."""

    list_display = [
        "class_name",
        "section",
        "academic_year",
        "day_of_week",
        "period_number",
        "subject",
        "teacher",
        "room_number",
        "start_time",
        "end_time",
        "is_active",
    ]
    list_filter = ["class_name", "section", "academic_year", "day_of_week", "is_active"]
    search_fields = ["class_name", "section", "subject", "teacher", "room_number"]
    ordering = ["day_of_week", "period_number"]

