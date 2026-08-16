from django.db import models
from django.utils import timezone
from django.core.exceptions import ValidationError
from datetime import timedelta


class Announcement(models.Model):
    """
    School Announcement model.

    Read by students (when is_published=True, targeting matches, and not expired),
    created/managed by future Teacher and Admin modules.

    Targeting rules (enforced in clean()):
      - SCHOOL_WIDE  : target_class=NULL, target_section=NULL → visible to all students
      - CLASS        : target_class required, target_section=NULL → visible to all sections of that class
      - SECTION      : target_class + target_section required → visible only to that class-section

    Expiry rules (computed via expires_at property):
      - No event_date  : expires published_at + 10 days
      - Has event_date : expires event_date  + 5 days
    """

    class TargetType(models.TextChoices):
        SCHOOL_WIDE = "SCHOOL_WIDE", "School-Wide (All Students)"
        CLASS = "CLASS", "Class Specific"
        SECTION = "SECTION", "Class & Section Specific"

    title = models.CharField(max_length=255)
    description = models.TextField()

    published_by = models.CharField(max_length=150, default="School Administration")
    published_at = models.DateTimeField(default=timezone.now, db_index=True)

    attachment = models.FileField(
        upload_to="announcements/attachments/",
        null=True,
        blank=True,
    )
    is_published = models.BooleanField(default=True, db_index=True)

    # ------------------------------------------------------------------
    # Targeting Fields
    # ------------------------------------------------------------------
    target_type = models.CharField(
        max_length=30,
        choices=TargetType.choices,
        default=TargetType.SCHOOL_WIDE,
        db_index=True,
    )
    # target_class: required for CLASS and SECTION types; NULL for SCHOOL_WIDE
    target_class = models.CharField(max_length=20, null=True, blank=True, db_index=True)
    # target_section: required for SECTION type; NULL for SCHOOL_WIDE and CLASS types
    target_section = models.CharField(max_length=10, null=True, blank=True, db_index=True)

    academic_year = models.CharField(max_length=20, default="2026-2027", db_index=True)

    # ------------------------------------------------------------------
    # Event / Schedule Fields (optional — only for event-type announcements)
    # ------------------------------------------------------------------
    event_date = models.DateField(
        null=True,
        blank=True,
        help_text="Date of the event (optional). E.g. sports day, PTM, etc.",
        db_index=True,
    )
    event_time_start = models.TimeField(
        null=True,
        blank=True,
        help_text="Event start time (optional). Leave blank if not applicable.",
    )
    event_time_end = models.TimeField(
        null=True,
        blank=True,
        help_text="Event end time (optional). Leave blank if not applicable.",
    )
    venue = models.CharField(
        max_length=200,
        null=True,
        blank=True,
        help_text="Venue or location for the event (optional).",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Announcement"
        verbose_name_plural = "Announcements"
        ordering = ["-published_at", "-id"]

    def __str__(self):
        return (
            f"{self.title} ({self.get_target_type_display()}) "
            f"- {self.published_at.strftime('%d-%b-%Y')}"
        )

    # ------------------------------------------------------------------
    # Expiry Logic
    # ------------------------------------------------------------------

    @property
    def expires_at(self):
        """
        Computed expiry datetime — never stored in DB.

        Rules:
          - Announcement WITH  event_date: expires event_date  + 5 days (end of that day)
          - Announcement WITHOUT event_date: expires published_at + 10 days

        Expired announcements are filtered out of the student API.
        They remain in the database for future Staff/Admin history & management.
        """
        if self.event_date:
            # event_date is a date, convert to aware datetime at end of day
            from datetime import datetime, time as dt_time
            event_end = datetime.combine(self.event_date, dt_time.max)
            if timezone.is_aware(self.published_at):
                event_end = timezone.make_aware(event_end)
            return event_end + timedelta(days=5)
        # No event date: expire 10 days after publication
        return self.published_at + timedelta(days=10)

    @property
    def is_expired(self):
        """Returns True if this announcement has passed its expiry window."""
        return timezone.now() > self.expires_at

    # ------------------------------------------------------------------
    # Validation
    # ------------------------------------------------------------------

    def clean(self):
        """
        Enforce targeting combination rules at model level.
        These rules are also enforced in the Admin form.
        """
        super().clean()

        if self.target_type == self.TargetType.SCHOOL_WIDE:
            if self.target_class:
                raise ValidationError(
                    {"target_class": "SCHOOL_WIDE announcements must not specify a target class."}
                )
            if self.target_section:
                raise ValidationError(
                    {"target_section": "SCHOOL_WIDE announcements must not specify a target section."}
                )

        elif self.target_type == self.TargetType.CLASS:
            if not self.target_class:
                raise ValidationError(
                    {"target_class": "A target class is required for CLASS announcements."}
                )
            if self.target_section:
                raise ValidationError(
                    {
                        "target_section": (
                            "Use target_type=SECTION to target a specific section. "
                            "CLASS announcements must not specify a target section."
                        )
                    }
                )

        elif self.target_type == self.TargetType.SECTION:
            if not self.target_class:
                raise ValidationError(
                    {"target_class": "A target class is required for SECTION announcements."}
                )
            if not self.target_section:
                raise ValidationError(
                    {"target_section": "A target section is required for SECTION announcements."}
                )

        # event_time_end requires event_time_start
        if self.event_time_end and not self.event_time_start:
            raise ValidationError(
                {"event_time_start": "Start time is required when an end time is specified."}
            )

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------

    def get_target_badge(self):
        """
        Returns a human-readable badge string for the announcement's target audience.
        This is the authoritative source — React must not compute this itself.
        """
        if self.target_type == self.TargetType.SCHOOL_WIDE:
            return "SCHOOL WIDE"
        if self.target_type == self.TargetType.CLASS:
            return f"CLASS {self.target_class}"
        if self.target_type == self.TargetType.SECTION:
            return f"CLASS {self.target_class}-{self.target_section}"
        return "SCHOOL WIDE"
