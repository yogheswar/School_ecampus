# Generated manually — Module 6 Update: Event fields + expiry support
#
# Adds to Announcement:
#   event_date       — optional date of the event
#   event_time_start — optional event start time
#   event_time_end   — optional event end time
#   venue            — optional venue/location string
#
# NOTE: expires_at is a computed @property on the model (not stored in DB).
# The student API filters expired announcements at query time using Python.
# No migration column is needed for expires_at.

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("announcements", "0002_rename_targeting_fields"),
    ]

    operations = [
        migrations.AddField(
            model_name="announcement",
            name="event_date",
            field=models.DateField(
                blank=True,
                db_index=True,
                help_text="Date of the event (optional). E.g. sports day, PTM, etc.",
                null=True,
            ),
        ),
        migrations.AddField(
            model_name="announcement",
            name="event_time_start",
            field=models.TimeField(
                blank=True,
                help_text="Event start time (optional). Leave blank if not applicable.",
                null=True,
            ),
        ),
        migrations.AddField(
            model_name="announcement",
            name="event_time_end",
            field=models.TimeField(
                blank=True,
                help_text="Event end time (optional). Leave blank if not applicable.",
                null=True,
            ),
        ),
        migrations.AddField(
            model_name="announcement",
            name="venue",
            field=models.CharField(
                blank=True,
                help_text="Venue or location for the event (optional).",
                max_length=200,
                null=True,
            ),
        ),
    ]
