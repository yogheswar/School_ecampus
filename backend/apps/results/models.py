from django.db import models
from django.utils import timezone
from apps.accounts.models import StudentProfile


def compute_grade_from_percentage(pct):
    """Grading standard across the school portal."""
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


class Result(models.Model):
    """
    Student academic examination result (parent record).
    One result per student for a specific examination term in an academic year.
    Child subjects are stored in ResultSubject.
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
        help_text="Select the enrolled student.",
    )
    academic_year = models.CharField(
        max_length=20,
        default="2026-2027",
        db_index=True,
        help_text="Academic year (e.g. 2026-2027).",
    )
    exam_name = models.CharField(
        max_length=100,
        blank=True,
        help_text="Exam name (e.g. Unit Test, Quarterly Examination, Half-Yearly Examination, Annual Examination).",
    )
    exam_type = models.CharField(
        max_length=30,
        choices=ExamType.choices,
        default=ExamType.UNIT_TEST,
        db_index=True,
        help_text="Standard examination category/term.",
    )
    published_date = models.DateField(
        default=timezone.localdate,
        help_text="Date when this examination result was published.",
    )
    final_status = models.CharField(
        max_length=10,
        choices=ResultStatus.choices,
        default=ResultStatus.PASS,
        help_text="Overall pass/fail status (auto-calculated from subjects, editable).",
    )
    final_grade = models.CharField(
        max_length=10,
        blank=True,
        null=True,
        help_text="Overall final grade (auto-calculated from percentage, editable).",
    )
    total_marks_obtained = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        default=0.00,
        blank=True,
        help_text="Total marks obtained across all subjects.",
    )
    total_maximum_marks = models.DecimalField(
        max_digits=8,
        decimal_places=2,
        default=0.00,
        blank=True,
        help_text="Maximum possible marks across all subjects.",
    )
    percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0.00,
        blank=True,
        help_text="Overall aggregate percentage.",
    )
    remarks = models.TextField(
        blank=True,
        null=True,
        help_text="General comments or administrator remarks.",
    )
    published = models.BooleanField(
        default=True,
        db_index=True,
        help_text="Publish status. If False, result is hidden from the student.",
    )
    published_at = models.DateTimeField(
        auto_now_add=True,
        help_text="Timestamp when the result record was created/published.",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Result"
        verbose_name_plural = "Results"
        ordering = ["-academic_year", "exam_type", "student"]
        unique_together = ["student", "academic_year", "exam_type"]

    def calculate_totals(self):
        """
        Recalculate summary figures from child ResultSubject records.
        """
        subjects = self.subjects.all()
        if not subjects.exists():
            return

        tot_obtained = sum(float(s.marks_obtained or 0.0) for s in subjects)
        tot_max = sum(float(s.maximum_marks or 0.0) for s in subjects)

        self.total_marks_obtained = round(tot_obtained, 2)
        self.total_maximum_marks = round(tot_max, 2)

        if tot_max > 0:
            self.percentage = round((tot_obtained / tot_max) * 100, 2)
        else:
            self.percentage = 0.00

        # Auto-compute grade & status
        self.final_grade = compute_grade_from_percentage(self.percentage)
        all_passed = all(s.status == ResultSubject.SubjectResultStatus.PASS for s in subjects)
        self.final_status = self.ResultStatus.PASS if (all_passed and self.percentage >= 40) else self.ResultStatus.FAIL

    def save(self, *args, **kwargs):
        if not self.exam_name:
            self.exam_name = self.get_exam_type_display()
        if not self.final_grade and self.percentage is not None:
            self.final_grade = compute_grade_from_percentage(float(self.percentage))
        super().save(*args, **kwargs)

    @property
    def display_total(self):
        return f"{self.total_marks_obtained:g} / {self.total_maximum_marks:g}"

    def __str__(self):
        student_id = self.student.user.admission_number if self.student and self.student.user else "Unknown"
        return f"{student_id} - {self.exam_name or self.get_exam_type_display()} ({self.academic_year})"


class ResultSubject(models.Model):
    """
    Subject-wise result detail linked to parent Result.
    """

    class SubjectResultStatus(models.TextChoices):
        PASS = "PASS", "Pass"
        FAIL = "FAIL", "Fail"

    result = models.ForeignKey(
        Result,
        on_delete=models.CASCADE,
        related_name="subjects",
        help_text="Parent examination result.",
    )
    subject = models.CharField(
        max_length=100,
        help_text="Subject name (e.g. Mathematics, Science, English, Computer Science).",
    )
    marks_obtained = models.DecimalField(
        max_digits=6,
        decimal_places=2,
        help_text="Marks obtained by the student.",
    )
    maximum_marks = models.DecimalField(
        max_digits=6,
        decimal_places=2,
        default=100.00,
        help_text="Maximum total marks.",
    )
    # Theory & Practical Support (Optional / for senior classes)
    has_practical = models.BooleanField(default=False)
    theory_marks = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)
    theory_max_marks = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)
    practical_marks = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)
    practical_max_marks = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)

    percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        blank=True,
        null=True,
        help_text="Subject percentage (auto-calculated).",
    )
    grade = models.CharField(
        max_length=10,
        blank=True,
        null=True,
        help_text="Subject grade (e.g. A+, A, B+, B, C, D, F).",
    )
    status = models.CharField(
        max_length=10,
        choices=SubjectResultStatus.choices,
        default=SubjectResultStatus.PASS,
        help_text="Pass or Fail.",
    )

    remarks = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        help_text="Subject-specific remarks (e.g. Outstanding performance).",
    )
    order = models.PositiveIntegerField(
        default=0,
        help_text="Display order.",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Subject Result"
        verbose_name_plural = "Subject Results"
        ordering = ["order", "id"]

    def calculate_percentage(self):
        tot_max = float(self.maximum_marks or 0.0)
        tot_obt = float(self.marks_obtained or 0.0)
        if tot_max > 0:
            return round((tot_obt / tot_max) * 100, 2)
        return 0.0

    def calculate_grade(self):
        pct = self.calculate_percentage()
        return compute_grade_from_percentage(pct)

    def save(self, *args, **kwargs):
        # If practical split is used, compute total marks obtained and max
        if self.has_practical:
            t_obt = float(self.theory_marks or 0.0) if self.theory_marks is not None else 0.0
            p_obt = float(self.practical_marks or 0.0) if self.practical_marks is not None else 0.0
            t_max = float(self.theory_max_marks or 0.0) if self.theory_max_marks is not None else 0.0
            p_max = float(self.practical_max_marks or 0.0) if self.practical_max_marks is not None else 0.0
            self.marks_obtained = round(t_obt + p_obt, 2)
            self.maximum_marks = round(t_max + p_max, 2) if (t_max + p_max) > 0 else 100.00
        else:
            if self.theory_marks is None and self.marks_obtained is not None:
                self.theory_marks = self.marks_obtained
            if self.theory_max_marks is None and self.maximum_marks is not None:
                self.theory_max_marks = self.maximum_marks

        pct = self.calculate_percentage()
        self.percentage = pct

        if not self.grade:
            self.grade = self.calculate_grade()

        if not self.status:
            self.status = self.SubjectResultStatus.PASS if pct >= 40 else self.SubjectResultStatus.FAIL

        super().save(*args, **kwargs)

    @property
    def display_total(self):
        obt = float(self.marks_obtained or 0.0)
        mx = float(self.maximum_marks or 0.0)
        return f"{obt:g} / {mx:g}"

    def __str__(self):
        return f"{self.subject}: {self.marks_obtained}/{self.maximum_marks} ({self.grade})"
