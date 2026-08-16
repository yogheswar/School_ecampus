from django.utils import timezone
from rest_framework import serializers
from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    """
    Serializer for Notification objects presented to the student.
    """

    notification_type_display = serializers.CharField(
        source="get_notification_type_display",
        read_only=True,
    )
    created_at_formatted = serializers.SerializerMethodField()
    time_ago = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = [
            "id",
            "notification_type",
            "notification_type_display",
            "title",
            "message",
            "related_url",
            "is_read",
            "created_at",
            "created_at_formatted",
            "time_ago",
        ]
        read_only_fields = fields

    def get_created_at_formatted(self, obj):
        if not obj.created_at:
            return ""
        # Localize if timezone is active
        dt = timezone.localtime(obj.created_at) if timezone.is_aware(obj.created_at) else obj.created_at
        return dt.strftime("%d-%b-%Y • %I:%M %p")

    def get_time_ago(self, obj):
        if not obj.created_at:
            return ""
        now = timezone.now()
        diff = now - obj.created_at
        seconds = diff.total_seconds()

        if seconds < 60:
            return "Just now"
        elif seconds < 3600:
            mins = int(seconds // 60)
            return f"{mins} min{'s' if mins > 1 else ''} ago"
        elif seconds < 86400:
            hours = int(seconds // 3600)
            return f"{hours} hr{'s' if hours > 1 else ''} ago"
        elif seconds < 172800:
            return "Yesterday"
        else:
            days = int(seconds // 86400)
            if days < 30:
                return f"{days} days ago"
            else:
                return obj.created_at.strftime("%d-%b-%Y")
