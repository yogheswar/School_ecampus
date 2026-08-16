"""
utils.py — Helper utilities for programmatic notification dispatch
"""

from .models import Notification


def create_notification(
    recipient,
    notification_type,
    title,
    message,
    related_url=None,
    expires_at=None,
):
    """
    Programmatically creates an in-app notification for a student profile.
    """
    if not recipient:
        return None

    return Notification.objects.create(
        recipient=recipient,
        notification_type=notification_type,
        title=title,
        message=message,
        related_url=related_url,
        expires_at=expires_at,
        is_read=False,
        is_active=True,
    )
