from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models
from django.utils import timezone

from .managers import CustomUserManager


class CustomUser(AbstractBaseUser, PermissionsMixin):
    """
    Custom user model for the E-Campus portal.

    Authentication identifier: admission_number (not email/username).

    Role field is designed to be extensible:
      - STUDENT: current implementation
      - TEACHER: future module
      - ADMIN:   future module (superuser)
    """

    class Role(models.TextChoices):
        STUDENT = "STUDENT", "Student"
        TEACHER = "TEACHER", "Teacher"
        ADMIN = "ADMIN", "Admin"

    # -----------------------------------------------------------------------
    # Core authentication fields
    # -----------------------------------------------------------------------
    admission_number = models.CharField(
        max_length=50,
        unique=True,
        db_index=True,
        help_text="Unique admission number used for login.",
    )
    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.STUDENT,
    )

    # -----------------------------------------------------------------------
    # Basic personal info (kept minimal for Module 1;
    # full profile is in StudentProfile)
    # -----------------------------------------------------------------------
    first_name = models.CharField(max_length=150, blank=True)
    last_name = models.CharField(max_length=150, blank=True)
    email = models.EmailField(blank=True)

    # -----------------------------------------------------------------------
    # Django required fields
    # -----------------------------------------------------------------------
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)

    objects = CustomUserManager()

    USERNAME_FIELD = "admission_number"
    REQUIRED_FIELDS = []  # No additional required fields for createsuperuser

    class Meta:
        verbose_name = "User"
        verbose_name_plural = "Users"
        ordering = ["admission_number"]

    def __str__(self):
        return f"{self.admission_number} ({self.get_role_display()})"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip() or self.admission_number

    @property
    def is_student(self):
        return self.role == self.Role.STUDENT

    @property
    def is_teacher(self):
        return self.role == self.Role.TEACHER


class StudentProfile(models.Model):
    """
    Extended profile for students.

    Only minimum fields needed for Module 1.
    Future modules will add: roll_number, class_name, section,
    academic_year, profile_photo, date_of_birth, gender,
    parent_info, contact_info, etc.
    """

    user = models.OneToOneField(
        CustomUser,
        on_delete=models.CASCADE,
        related_name="student_profile",
        limit_choices_to={"role": CustomUser.Role.STUDENT},
    )

    # Academic & Personal fields
    student_id = models.CharField(max_length=50, blank=True, null=True)
    application_number = models.CharField(max_length=50, blank=True, null=True)
    roll_number = models.CharField(max_length=50, blank=True, null=True)
    class_name = models.CharField(max_length=50, blank=True, null=True)
    section = models.CharField(max_length=10, blank=True, null=True)
    academic_year = models.CharField(max_length=20, blank=True, null=True)
    batch = models.CharField(max_length=50, blank=True, null=True)
    date_of_birth = models.DateField(blank=True, null=True)
    gender = models.CharField(max_length=20, blank=True, null=True)
    blood_group = models.CharField(max_length=10, blank=True, null=True)
    date_of_admission = models.DateField(blank=True, null=True)
    student_status = models.CharField(max_length=50, blank=True, null=True, default="Active")
    school_name = models.CharField(max_length=200, blank=True, null=True)
    course_program = models.CharField(max_length=150, blank=True, null=True)
    medium_of_instruction = models.CharField(max_length=50, blank=True, null=True)
    profile_photo = models.ImageField(upload_to="profile_photos/", blank=True, null=True)

    # Legacy / Compatibility parent info fields
    parent_name = models.CharField(max_length=150, blank=True, null=True)
    parent_contact = models.CharField(max_length=20, blank=True, null=True)
    address = models.TextField(blank=True, null=True)

    # Communication & Address fields
    personal_email = models.EmailField(blank=True, null=True)
    student_mobile = models.CharField(max_length=20, blank=True, null=True)
    alternate_mobile = models.CharField(max_length=20, blank=True, null=True)
    permanent_address = models.TextField(blank=True, null=True)
    current_address = models.TextField(blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    state = models.CharField(max_length=100, blank=True, null=True)
    country = models.CharField(max_length=100, blank=True, null=True)
    pincode = models.CharField(max_length=20, blank=True, null=True)
    emergency_contact_number = models.CharField(max_length=20, blank=True, null=True)

    # School & Other fields
    previous_school = models.CharField(max_length=200, blank=True, null=True)
    previous_class = models.CharField(max_length=50, blank=True, null=True)
    tc_number = models.CharField(max_length=50, blank=True, null=True)
    admission_category = models.CharField(max_length=50, blank=True, null=True)
    student_type = models.CharField(max_length=50, blank=True, null=True)
    transport_route = models.CharField(max_length=100, blank=True, null=True)
    bus_number = models.CharField(max_length=50, blank=True, null=True)
    house_team = models.CharField(max_length=50, blank=True, null=True)
    class_teacher = models.CharField(max_length=150, blank=True, null=True)
    languages_known = models.CharField(max_length=200, blank=True, null=True)
    nationality = models.CharField(max_length=50, blank=True, null=True)
    mother_tongue = models.CharField(max_length=50, blank=True, null=True)
    library_id = models.CharField(max_length=50, blank=True, null=True)
    fee_category = models.CharField(max_length=50, blank=True, null=True)
    scholarship_status = models.CharField(max_length=100, blank=True, null=True)
    special_category = models.CharField(max_length=100, blank=True, null=True)
    remarks = models.TextField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Student Profile"
        verbose_name_plural = "Student Profiles"

    def __str__(self):
        return f"Profile: {self.user.admission_number}"


class StudentFamilyDetails(models.Model):
    """
    Family details associated with a StudentProfile.
    """
    profile = models.OneToOneField(
        StudentProfile,
        on_delete=models.CASCADE,
        related_name="family_details",
    )
    father_name = models.CharField(max_length=150, blank=True, null=True)
    mother_name = models.CharField(max_length=150, blank=True, null=True)
    guardian_name = models.CharField(max_length=150, blank=True, null=True)

    father_occupation = models.CharField(max_length=150, blank=True, null=True)
    mother_occupation = models.CharField(max_length=150, blank=True, null=True)
    guardian_occupation = models.CharField(max_length=150, blank=True, null=True)

    father_mobile = models.CharField(max_length=20, blank=True, null=True)
    mother_mobile = models.CharField(max_length=20, blank=True, null=True)
    guardian_mobile = models.CharField(max_length=20, blank=True, null=True)

    parent_email = models.EmailField(blank=True, null=True)
    alternate_parent_email = models.EmailField(blank=True, null=True)

    emergency_contact_name = models.CharField(max_length=150, blank=True, null=True)
    emergency_contact_relationship = models.CharField(max_length=50, blank=True, null=True)

    parent_address = models.TextField(blank=True, null=True)
    guardian_address = models.TextField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Student Family Details"
        verbose_name_plural = "Student Family Details"

    def __str__(self):
        return f"Family Details: {self.profile.user.admission_number}"


class Attendance(models.Model):
    """
    Day-based attendance model for school students.
    One record per student per school date.
    No period-wise or subject-wise fields.
    """

    class Status(models.TextChoices):
        PRESENT = "PRESENT", "Present"
        ABSENT = "ABSENT", "Absent"
        LEAVE = "LEAVE", "Leave"
        HOLIDAY = "HOLIDAY", "Holiday"

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.CASCADE,
        related_name="attendance_records",
    )
    date = models.DateField(db_index=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PRESENT,
    )
    description = models.CharField(max_length=255, blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Attendance"
        verbose_name_plural = "Attendance Records"
        ordering = ["-date"]
        unique_together = ["student", "date"]

    def __str__(self):
        return f"{self.student.user.admission_number} - {self.date}: {self.status}"


class TimetableEntry(models.Model):
    """
    Timetable entry model for school classes/sections.
    Linked to class_name, section, academic_year, day_of_week, and period_number.
    Read by students, created/managed by future Staff/Admin modules.
    """

    class DayOfWeek(models.TextChoices):
        MONDAY = "MONDAY", "Monday"
        TUESDAY = "TUESDAY", "Tuesday"
        WEDNESDAY = "WEDNESDAY", "Wednesday"
        THURSDAY = "THURSDAY", "Thursday"
        FRIDAY = "FRIDAY", "Friday"
        SATURDAY = "SATURDAY", "Saturday"

    class_name = models.CharField(max_length=20, db_index=True)
    section = models.CharField(max_length=10, db_index=True)
    academic_year = models.CharField(max_length=20, default="2026-2027", db_index=True)
    day_of_week = models.CharField(max_length=15, choices=DayOfWeek.choices, db_index=True)
    period_number = models.IntegerField()

    subject = models.CharField(max_length=100)
    teacher = models.CharField(max_length=150)
    room_number = models.CharField(max_length=50)

    start_time = models.TimeField()
    end_time = models.TimeField()

    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Timetable Entry"
        verbose_name_plural = "Timetable Entries"
        ordering = ["day_of_week", "period_number"]
        unique_together = ["class_name", "section", "academic_year", "day_of_week", "period_number"]

    def __str__(self):
        return f"{self.class_name}-{self.section} ({self.day_of_week} P{self.period_number}): {self.subject}"
