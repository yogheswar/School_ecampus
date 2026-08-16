"""
models.py — Notifications Models for School E-Campus Portal

Module 8: Student In-App Notifications Center
Architecturally supports Classes 1 to 12.

Each notification is targeted to an individual student (StudentProfile recipient)
and references academic events (Announcements, Study Materials, Results, Attendance,
Timetable updates, and General school alerts).
"""

from django.db import models


class Notification(models.Model):
    """
    In-app alert/notification delivered to an enrolled student.
    """

    class NotificationType(models.TextChoices):
        ANNOUNCEMENT = "ANNOUNCEMENT", "Announcement"
        STUDY_MATERIAL = "STUDY_MATERIAL", "Study Material"
        RESULT = "RESULT", "Result"
        ATTENDANCE = "ATTENDANCE", "Attendance"
        TIMETABLE = "TIMETABLE", "Timetable"
        GENERAL = "GENERAL", "General"

    recipient = models.ForeignKey(
        "accounts.StudentProfile",
        on_delete=models.CASCADE,
        related_name="notifications",
        help_text="Enrolled student who receives this notification.",
    )
    notification_type = models.CharField(
        max_length=30,
        choices=NotificationType.choices,
        default=NotificationType.GENERAL,
        db_index=True,
        help_text="Category of the notification event.",
    )
    title = models.CharField(
        max_length=255,
        help_text="Short, prominent title for the alert.",
    )
    message = models.TextField(
        help_text="Descriptive message content.",
    )
    related_url = models.CharField(
        max_length=500,
        blank=True,
        null=True,
        help_text="Internal portal route (e.g. /student/materials or /student/results).",
    )
    study_material = models.ForeignKey(
        "materials.StudyMaterial",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="notifications",
        help_text="Referenced study material for STUDY_MATERIAL notification type.",
    )
    announcement = models.ForeignKey(
        "announcements.Announcement",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="notifications",
        help_text="Referenced announcement for ANNOUNCEMENT notification type.",
    )
    result = models.ForeignKey(
        "results.Result",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="notifications",
        help_text="Referenced academic result for RESULT notification type.",
    )
    is_read = models.BooleanField(
        default=False,
        db_index=True,
        help_text="Flag indicating if the student has marked or viewed this notification.",
    )
    is_active = models.BooleanField(
        default=True,
        db_index=True,
        help_text="Flag for soft deletion or disabling old notices.",
    )
    expires_at = models.DateTimeField(
        blank=True,
        null=True,
        help_text="Optional expiration timestamp after which the notice is hidden.",
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        db_index=True,
    )
    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        verbose_name = "Notification"
        verbose_name_plural = "Notifications"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["recipient", "is_read"]),
            models.Index(fields=["recipient", "created_at"]),
            models.Index(fields=["recipient", "is_active"]),
            models.Index(fields=["recipient", "is_read", "is_active"]),
            models.Index(fields=["study_material"]),
            models.Index(fields=["announcement"]),
            models.Index(fields=["result"]),
        ]

    def clean(self):
        from django.core.exceptions import ValidationError
        if self.notification_type == self.NotificationType.STUDY_MATERIAL and not self.study_material:
            raise ValidationError({
                "study_material": "A Study Material must be selected for Study Material notifications."
            })
        if self.notification_type == self.NotificationType.ANNOUNCEMENT and not self.announcement:
            raise ValidationError({
                "announcement": "An Announcement must be selected for Announcement notifications."
            })
        if self.notification_type == self.NotificationType.RESULT and not self.result:
            raise ValidationError({
                "result": "A Result must be selected for Result notifications."
            })
        if self.notification_type != self.NotificationType.STUDY_MATERIAL and self.study_material:
            self.study_material = None
        if self.notification_type != self.NotificationType.ANNOUNCEMENT and self.announcement:
            self.announcement = None
        if self.notification_type != self.NotificationType.RESULT and self.result:
            self.result = None

    def save(self, *args, **kwargs):
        # Auto-generate destination URL from real database relationships
        if self.notification_type == self.NotificationType.STUDY_MATERIAL and self.study_material:
            self.related_url = f"/student/materials?subject={self.study_material.subject_id}&category={self.study_material.category}"
        elif self.notification_type == self.NotificationType.ANNOUNCEMENT and self.announcement:
            self.related_url = f"/student/announcements?announcement={self.announcement_id}"
        elif self.notification_type == self.NotificationType.RESULT and self.result:
            self.related_url = f"/student/results?exam={self.result.exam_type}"
        super().save(*args, **kwargs)

    def __str__(self):
        status = "Read" if self.is_read else "Unread"
        return f"[{self.notification_type}] {self.title} -> {self.recipient.user.admission_number} ({status})"
