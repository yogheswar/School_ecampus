# Generated manually for Module 6 — Announcement Targeting Logic
# Migration: 0002_rename_targeting_fields
#
# Changes:
#   1. Rename field class_name  → target_class   (Announcement)
#   2. Rename field section     → target_section  (Announcement)
#   3. AlterField target_type choices:
#         CLASS_SPECIFIC  → CLASS
#         SECTION_SPECIFIC → SECTION

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("announcements", "0001_initial"),
    ]

    operations = [
        # 1. Rename class_name → target_class
        migrations.RenameField(
            model_name="announcement",
            old_name="class_name",
            new_name="target_class",
        ),
        # 2. Rename section → target_section
        migrations.RenameField(
            model_name="announcement",
            old_name="section",
            new_name="target_section",
        ),
        # 3. Update the target_type choices AND migrate existing choice values
        #    Step A: Rename stored values CLASS_SPECIFIC → CLASS, SECTION_SPECIFIC → SECTION
        migrations.RunSQL(
            sql="""
                UPDATE announcements_announcement
                SET target_type = 'CLASS'
                WHERE target_type = 'CLASS_SPECIFIC';

                UPDATE announcements_announcement
                SET target_type = 'SECTION'
                WHERE target_type = 'SECTION_SPECIFIC';
            """,
            reverse_sql="""
                UPDATE announcements_announcement
                SET target_type = 'CLASS_SPECIFIC'
                WHERE target_type = 'CLASS';

                UPDATE announcements_announcement
                SET target_type = 'SECTION_SPECIFIC'
                WHERE target_type = 'SECTION';
            """,
        ),
        # Step B: Update the Django field definition (choices + max_length constraint stays 30)
        migrations.AlterField(
            model_name="announcement",
            name="target_type",
            field=models.CharField(
                choices=[
                    ("SCHOOL_WIDE", "School-Wide (All Students)"),
                    ("CLASS", "Class Specific"),
                    ("SECTION", "Class & Section Specific"),
                ],
                db_index=True,
                default="SCHOOL_WIDE",
                max_length=30,
            ),
        ),
    ]
