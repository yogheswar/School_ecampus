from rest_framework import serializers
from .models import Announcement


class AnnouncementSerializer(serializers.ModelSerializer):
    """
    Serializer for Announcement objects — student read-only consumption.

    Fields exposed to students:
      - Core: id, title, description, published_by, published_at
      - Computed: published_date_formatted, target_badge (for card display)
      - Event (optional): event_date, event_date_formatted, event_time_start,
        event_time_end, event_time_display, venue
        (all nullable — modal hides fields that are null)

    NOT exposed to students:
      - attachment / attachment_url (removed from student UI)
      - target_class / target_section (internal targeting data)
      - academic_year (internal)
    """

    published_date_formatted = serializers.SerializerMethodField()

    # Server-computed badge:  "SCHOOL WIDE" | "CLASS VII" | "CLASS VII-A"
    # Used on compact card display only — not shown in the modal.
    target_badge = serializers.SerializerMethodField()

    # Event date formatted as "29-Aug-2026" (null if no event)
    event_date_formatted = serializers.SerializerMethodField()

    # Single human-readable time string: "09:00 AM - 04:00 PM" or "09:00 AM"
    # Null when neither start nor end time is set.
    event_time_display = serializers.SerializerMethodField()

    class Meta:
        model = Announcement
        fields = [
            "id",
            "title",
            "description",
            "published_by",
            "published_at",
            "published_date_formatted",
            "target_badge",
            # Event fields — all nullable
            "event_date",
            "event_date_formatted",
            "event_time_start",
            "event_time_end",
            "event_time_display",
            "venue",
        ]

    def get_published_date_formatted(self, obj):
        if obj.published_at:
            return obj.published_at.strftime("%d-%b-%Y")
        return ""

    def get_target_badge(self, obj):
        """Authoritative badge label — React displays, never computes."""
        return obj.get_target_badge()

    def get_event_date_formatted(self, obj):
        if obj.event_date:
            return obj.event_date.strftime("%d-%b-%Y")
        return None

    def get_event_time_display(self, obj):
        """
        Returns a human-readable time range string.
        Examples:
          start=09:00, end=16:00  → "09:00 AM - 04:00 PM"
          start=09:00, end=None   → "09:00 AM"
          start=None,  end=None   → None
        """
        if not obj.event_time_start:
            return None
        start = obj.event_time_start.strftime("%I:%M %p").lstrip("0") or "12:00 AM"
        if obj.event_time_end:
            end = obj.event_time_end.strftime("%I:%M %p").lstrip("0") or "12:00 AM"
            return f"{start} - {end}"
        return start
