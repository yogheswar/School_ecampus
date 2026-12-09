"""
signals.py — Domain event signals for automatic system-generated notifications.

Module 8: System-Generated Notifications
Architecture:
  Module Record Created / Published (e.g. StudyMaterial)
        ↓
  Signal Triggered
        ↓
  Targeted Students Identified (Class & Section Isolation)
        ↓
  Notification Generated (Deduplicated per publish event)
"""

from django.db.models.signals import post_save
from django.dispatch import receiver
from django.db.models import Q

from apps.materials.models import StudyMaterial
from apps.announcements.models import Announcement
from apps.results.models import Result
from apps.accounts.models import StudentProfile
from .models import Notification


@receiver(post_save, sender=StudyMaterial)
def on_study_material_saved(sender, instance, created, **kwargs):
    """
    Automatically creates in-app notifications for eligible students when a StudyMaterial is published.
    Deduplication rule: If a notification already exists for (study_material, student), do not duplicate.
    """
    if not instance.is_published:
        return

    subject = instance.subject
    if not subject or not subject.class_name:
        return

    # Find eligible students matching the subject's class (and optional target_section)
    students_qs = StudentProfile.objects.filter(
        class_name__iexact=subject.class_name,
        user__is_active=True,
    )

    if instance.target_section and instance.target_section.strip():
        students_qs = students_qs.filter(section__iexact=instance.target_section.strip())

    category_label = instance.get_category_display()
    title = f"New {subject.name} Study Material"
    message = f"'{instance.title}' has been uploaded for Class {subject.class_name} ({category_label})."
    destination_url = f"/student/materials?subject={subject.id}&category={instance.category}"

    notifications_to_create = []
    for profile in students_qs:
        # Deduplication check: Do not create duplicate notifications for normal edits
        already_notified = Notification.objects.filter(
            recipient=profile,
            study_material=instance,
        ).exists()

        if not already_notified:
            notifications_to_create.append(
                Notification(
                    recipient=profile,
                    notification_type=Notification.NotificationType.STUDY_MATERIAL,
                    study_material=instance,
                    title=title,
                    message=message,
                    related_url=destination_url,
                    is_read=False,
                    is_active=True,
                )
            )

    if notifications_to_create:
        Notification.objects.bulk_create(notifications_to_create)


@receiver(post_save, sender=Announcement)
def on_announcement_saved(sender, instance, created, **kwargs):
    """
    Automatically creates in-app notifications for eligible students when an Announcement is published.
    Adheres strictly to Module 6 targeting rules (SCHOOL_WIDE, CLASS, SECTION) and deduplication.
    """
    if not instance.is_published:
        return

    # Targeting logic matching Module 6
    if instance.target_type == Announcement.TargetType.SCHOOL_WIDE:
        students_qs = StudentProfile.objects.filter(user__is_active=True)
    elif instance.target_type == Announcement.TargetType.CLASS:
        if not instance.target_class or not instance.target_class.strip():
            return
        students_qs = StudentProfile.objects.filter(
            class_name__iexact=instance.target_class.strip(),
            user__is_active=True,
        )
    elif instance.target_type == Announcement.TargetType.SECTION:
        if not instance.target_class or not instance.target_section:
            return
        students_qs = StudentProfile.objects.filter(
            class_name__iexact=instance.target_class.strip(),
            section__iexact=instance.target_section.strip(),
            user__is_active=True,
        )
    else:
        return

    title = instance.title
    message = f"A new {instance.get_target_type_display().lower()} announcement '{instance.title}' has been published."
    destination_url = f"/student/announcements?announcement={instance.id}"

    notifications_to_create = []
    for profile in students_qs:
        # Deduplication check: Do not create duplicate notifications for normal edits
        already_notified = Notification.objects.filter(
            recipient=profile,
            announcement=instance,
        ).exists()

        if not already_notified:
            notifications_to_create.append(
                Notification(
                    recipient=profile,
                    notification_type=Notification.NotificationType.ANNOUNCEMENT,
                    announcement=instance,
                    title=title,
                    message=message,
                    related_url=destination_url,
                    is_read=False,
                    is_active=True,
                )
            )

    if notifications_to_create:
        Notification.objects.bulk_create(notifications_to_create)


@receiver(post_save, sender=Result)
def on_result_saved(sender, instance, created, **kwargs):
    """
    Automatically creates an in-app notification for the specific student when an academic Result is published.
    Deduplication rule: If a notification already exists for (result, student), do not duplicate on normal edits.
    """
    if not instance.published:
        return

    profile = instance.student
    if not profile or not profile.user or not profile.user.is_active:
        return

    # Check deduplication
    already_notified = Notification.objects.filter(
        recipient=profile,
        result=instance,
    ).exists()

    if not already_notified:
        exam_title = instance.exam_name or instance.get_exam_type_display()
        title = "New Result Published"
        message = f"Your {exam_title} result has been published."
        destination_url = f"/student/results?exam={instance.exam_type}"

        Notification.objects.create(
            recipient=profile,
            notification_type=Notification.NotificationType.RESULT,
            result=instance,
            title=title,
            message=message,
            related_url=destination_url,
            is_read=False,
            is_active=True,
        )

