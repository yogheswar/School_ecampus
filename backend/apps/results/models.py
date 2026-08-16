from django.db import models
from apps.accounts.models import StudentProfile


class Result(models.Model):
    """
    Student academic result record for a specific subject in an examination.
    Supports both Theory-Only subjects and Theory + Practical subjects.
    Read by students (when published=True), managed by future Staff/Teacher modules.
    """

    class ExamType(models.TextChoices):
        UNIT_TEST = "UNIT_TEST", "Unit Test"
        QUARTERLY = "QUARTERLY", "Quarterly Examination"
        HALF_YEARLY = "HALF_YEARLY", "Half-Yearly Examination"
        ANNUAL = "ANNUAL", "Annual Examination"

    class ResultStatus(models.TextChoices):
        PASS = "PASS", "Pass"
        FAIL = "FAIL", "Fail"

    student = models.ForeignKey(
        StudentProfile,
        on_delete=models.CASCADE,
        related_name="results",
    )
    academic_year = models.CharField(max_length=20, default="2026-2027", db_index=True)
    exam_type = models.CharField(max_length=30, choices=ExamType.choices, db_index=True)
    subject = models.CharField(max_length=100)

    # Subject Component Flags
    has_practical = models.BooleanField(default=False)

    # Theory Marks
    theory_marks = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)
    theory_max_marks = models.DecimalField(max_digits=6, decimal_places=2, default=100.00)

    # Practical Marks (Only applicable when has_practical=True)
    practical_marks = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)
    practical_max_marks = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)

    # Computed Overall Grade & Status
    grade = models.CharField(max_length=10, blank=True, null=True)
    result_status = models.CharField(
        max_length=10,
        choices=ResultStatus.choices,
        default=ResultStatus.PASS,
    )
    remarks = models.CharField(max_length=255, blank=True, null=True)

    published = models.BooleanField(default=True, db_index=True)
    published_at = models.DateTimeField(auto_now_add=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Result"
        verbose_name_plural = "Results"
        ordering = ["academic_year", "exam_type", "subject"]
        unique_together = ["student", "academic_year", "exam_type", "subject"]

    @property
    def get_total_obtained(self):
        t = float(self.theory_marks) if self.theory_marks is not None else 0.0
        p = float(self.practical_marks) if (self.has_practical and self.practical_marks is not None) else 0.0
        return round(t + p, 2)

    @property
    def get_total_max(self):
        t = float(self.theory_max_marks) if self.theory_max_marks is not None else 0.0
        p = float(self.practical_max_marks) if (self.has_practical and self.practical_max_marks is not None) else 0.0
        return round(t + p, 2)

    def calculate_percentage(self):
        tot_max = self.get_total_max
        if tot_max > 0:
            return round((self.get_total_obtained / tot_max) * 100, 2)
        return 0.0

    def calculate_grade(self):
        pct = self.calculate_percentage()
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

    def save(self, *args, **kwargs):
        # Auto-compute grade and pass/fail status before saving
        if not self.grade:
            self.grade = self.calculate_grade()
        pct = self.calculate_percentage()
        self.result_status = self.ResultStatus.PASS if pct >= 40 else self.ResultStatus.FAIL
        super().save(*args, **kwargs)

    def __str__(self):
        tot_obt = self.get_total_obtained
        tot_max = self.get_total_max
        return f"{self.student.user.admission_number} - {self.get_exam_type_display()} ({self.subject}): {tot_obt}/{tot_max}"
