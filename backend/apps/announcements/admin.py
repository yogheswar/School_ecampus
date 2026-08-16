from django import forms
from django.contrib import admin
from .models import Announcement


class AnnouncementAdminForm(forms.ModelForm):
    """
    Custom admin form that enforces targeting validation rules:

      SCHOOL_WIDE  → target_class and target_section must be blank
      CLASS        → target_class required; target_section must be blank
      SECTION      → both target_class and target_section required

    These are also enforced at model level via Announcement.clean(),
    but the form provides cleaner inline error messages in the Django admin UI.
    """

    class Meta:
        model = Announcement
        fields = "__all__"

    def clean(self):
        cleaned_data = super().clean()
        target_type = cleaned_data.get("target_type")
        target_class = (cleaned_data.get("target_class") or "").strip()
        target_section = (cleaned_data.get("target_section") or "").strip()

        if target_type == Announcement.TargetType.SCHOOL_WIDE:
            if target_class:
                self.add_error(
                    "target_class",
                    "SCHOOL_WIDE announcements must not have a target class.",
                )
            if target_section:
                self.add_error(
                    "target_section",
                    "SCHOOL_WIDE announcements must not have a target section.",
                )

        elif target_type == Announcement.TargetType.CLASS:
            if not target_class:
                self.add_error(
                    "target_class",
                    "Target class is required for CLASS announcements (e.g. 'VII').",
                )
            if target_section:
                self.add_error(
                    "target_section",
                    (
                        "CLASS announcements must not have a target section. "
                        "Use target_type=SECTION to target a specific class-section."
                    ),
                )

        elif target_type == Announcement.TargetType.SECTION:
            if not target_class:
                self.add_error(
                    "target_class",
                    "Target class is required for SECTION announcements (e.g. 'VII').",
                )
            if not target_section:
                self.add_error(
                    "target_section",
                    "Target section is required for SECTION announcements (e.g. 'A').",
                )

        # Normalise to None so the model stores NULL (not empty string)
        if not target_class:
            cleaned_data["target_class"] = None
        if not target_section:
            cleaned_data["target_section"] = None

        return cleaned_data


@admin.register(Announcement)
class AnnouncementAdmin(admin.ModelAdmin):
    """
    Django Admin for Announcement model.
    Supports creating/editing announcements with correct targeting.
    """

    form = AnnouncementAdminForm

    list_display = [
        "title",
        "target_type",
        "target_class",
        "target_section",
        "published_by",
        "published_at",
        "event_date",
        "is_published",
        "academic_year",
    ]
    list_filter = ["target_type", "is_published", "academic_year", "target_class"]
    search_fields = ["title", "description", "published_by", "target_class"]
    ordering = ["-published_at", "-id"]
    readonly_fields = ["created_at", "updated_at"]

    fieldsets = [
        (
            "Content",
            {
                "fields": ["title", "description", "published_by"],
            },
        ),
        (
            "Targeting",
            {
                "fields": ["target_type", "target_class", "target_section"],
                "description": (
                    "SCHOOL_WIDE: leave class and section blank. "
                    "CLASS: fill class only. "
                    "SECTION: fill both class and section."
                ),
            },
        ),
        (
            "Event Details (Optional)",
            {
                "fields": ["event_date", "event_time_start", "event_time_end", "venue"],
                "description": (
                    "Fill these fields only for event-type announcements "
                    "(e.g. Sports Day, PTM, Examinations). "
                    "Leave blank for general notices. "
                    "Expiry: with event_date → event_date+5 days; without → published_at+10 days."
                ),
            },
        ),
        (
            "Publication",
            {
                "fields": ["is_published", "published_at", "academic_year"],
            },
        ),
        (
            "Attachment",
            {
                "fields": ["attachment"],
                "classes": ["collapse"],
            },
        ),
        (
            "Metadata",
            {
                "fields": ["created_at", "updated_at"],
                "classes": ["collapse"],
            },
        ),
    ]
