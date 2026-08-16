from django.db import models


class Subject(models.Model):
    """
    Academic subject associated with a specific class.
    Supports all classes from Class I to Class XII.
    Dynamic and database-driven (no hardcoded subject lists).
    """

    name = models.CharField(max_length=100, help_text="e.g. Mathematics, General Science, English")
    code = models.CharField(max_length=30, blank=True, null=True, help_text="e.g. MTH-07, SCI-10")
    class_name = models.CharField(
        max_length=20,
        db_index=True,
        help_text="Class identifier e.g. I, II, III, IV, V, VI, VII, VIII, IX, X, XI, XII",
    )
    icon = models.CharField(
        max_length=50,
        default="book",
        help_text="Icon / topic indicator (e.g. calculator, science, book, globe, code)",
    )
    description = models.TextField(blank=True, null=True)
    academic_year = models.CharField(max_length=20, default="2026-2027", db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Subject"
        verbose_name_plural = "Subjects"
        ordering = ["class_name", "name"]
        unique_together = ["name", "class_name", "academic_year"]

    def __str__(self):
        return f"{self.name} (Class {self.class_name})"


class StudyMaterial(models.Model):
    """
    Study material item under a specific Subject and Category.
    """

    class Category(models.TextChoices):
        ANNOUNCEMENTS_ACTIVITIES = (
            "ANNOUNCEMENTS_ACTIVITIES",
            "Announcements / Activities",
        )
        SYLLABUS = "SYLLABUS", "Syllabus"
        TEXTBOOKS_REFERENCES = (
            "TEXTBOOKS_REFERENCES",
            "Textbooks & References",
        )
        PREVIOUS_YEAR_QUESTIONS = (
            "PREVIOUS_YEAR_QUESTIONS",
            "Previous Year Questions",
        )
        QUESTION_BANKS = "QUESTION_BANKS", "Question Banks"
        EXTRAS = "EXTRAS", "Extras"
        LAB_SESSIONS = "LAB_SESSIONS", "Lab Sessions"

    subject = models.ForeignKey(
        Subject,
        on_delete=models.CASCADE,
        related_name="materials",
    )
    category = models.CharField(
        max_length=40,
        choices=Category.choices,
        db_index=True,
    )
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    chapter_or_unit = models.CharField(
        max_length=150,
        blank=True,
        null=True,
        help_text="e.g. Chapter 3: Linear Equations, Unit 1: Thermodynamics",
    )

    file_attachment = models.FileField(
        upload_to="study_materials/attachments/",
        blank=True,
        null=True,
        help_text="Upload PDF, document, worksheet, or lab manual",
    )
    external_link = models.URLField(
        blank=True,
        null=True,
        help_text="Optional external link (e.g. video lecture, digital resource, simulation)",
    )

    # Optional section targeting (NULL = visible to all sections of that class)
    target_section = models.CharField(
        max_length=10,
        blank=True,
        null=True,
        db_index=True,
        help_text="Optional section targeting (e.g. 'A'). Leave blank for all sections.",
    )

    academic_year = models.CharField(max_length=20, default="2026-2027", db_index=True)
    is_published = models.BooleanField(default=True, db_index=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Study Material"
        verbose_name_plural = "Study Materials"
        ordering = ["-created_at", "-id"]

    def __str__(self):
        return f"[{self.get_category_display()}] {self.title} - {self.subject.name} (Class {self.subject.class_name})"
