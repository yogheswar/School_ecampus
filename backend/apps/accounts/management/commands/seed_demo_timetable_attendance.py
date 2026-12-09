"""
Management command: seed_demo_timetable_attendance

Seeds realistic timetable and attendance demo data for the E-Campus
Student Portal client demonstration.

Target student:
    Admission Number : STU2024001
    Name             : Alex Johnson
    Class            : VII
    Section          : A
    Academic Year    : 2026-2027

What this command creates:
    1. TimetableEntry records for Class VII / Section A / 2026-2027
       (Mon–Fri, 5 periods per day = 25 total entries)
    2. Attendance records for July 2026 and Aug 16–20, 2026
       (extends the Jun–Aug 15 records already seeded by create_test_student)

This command is fully idempotent — re-running will not create duplicates.

Usage:
    python manage.py seed_demo_timetable_attendance
"""

from datetime import date, time, timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from apps.accounts.models import Attendance, StudentProfile, TimetableEntry

User = get_user_model()

# ---------------------------------------------------------------------------
# Timetable Schedule — Class VII / Section A / Academic Year 2026-2027
#
# Period timings (with break gaps):
#   Period 1  08:30 – 09:15
#   Period 2  09:15 – 10:00
#   [Short break 10:00 – 10:15]
#   Period 3  10:15 – 11:00
#   Period 4  11:00 – 11:45
#   [Lunch break 11:45 – 12:00]
#   Period 5  12:00 – 12:45
#   [School ends 12:45]
#
# Teacher assignments:
#   Mathematics      → Mrs. Anitha Sharma      Room 201
#   English          → Mr. Thomas Rajan        Room 202
#   Science          → Mrs. Lakshmi Nair       Room 203
#   Social Science   → Mr. Suresh Pillai       Room 204
#   Computer Science → Ms. Divya Menon         Lab 1
#   Tamil            → Mrs. Saranya Krishnan   Room 205
#   Physical Education → Coach Vijay Kumar     Sports Ground
# ---------------------------------------------------------------------------
TIMETABLE_SCHEDULE = {
    "MONDAY": [
        # (period_num, subject, teacher, room, start_time, end_time)
        (1, "Mathematics",      "Mrs. Anitha Sharma",    "Room 201",     time(8, 30),  time(9, 15)),
        (2, "English",          "Mr. Thomas Rajan",      "Room 202",     time(9, 15),  time(10, 0)),
        (3, "Science",          "Mrs. Lakshmi Nair",     "Room 203",     time(10, 15), time(11, 0)),
        (4, "Social Science",   "Mr. Suresh Pillai",     "Room 204",     time(11, 0),  time(11, 45)),
        (5, "Computer Science", "Ms. Divya Menon",       "Lab 1",        time(12, 0),  time(12, 45)),
    ],
    "TUESDAY": [
        (1, "Tamil",             "Mrs. Saranya Krishnan", "Room 205",     time(8, 30),  time(9, 15)),
        (2, "Mathematics",       "Mrs. Anitha Sharma",    "Room 201",     time(9, 15),  time(10, 0)),
        (3, "Science",           "Mrs. Lakshmi Nair",     "Room 203",     time(10, 15), time(11, 0)),
        (4, "English",           "Mr. Thomas Rajan",      "Room 202",     time(11, 0),  time(11, 45)),
        (5, "Physical Education","Coach Vijay Kumar",     "Sports Ground",time(12, 0),  time(12, 45)),
    ],
    "WEDNESDAY": [
        (1, "Social Science",    "Mr. Suresh Pillai",     "Room 204",     time(8, 30),  time(9, 15)),
        (2, "Mathematics",       "Mrs. Anitha Sharma",    "Room 201",     time(9, 15),  time(10, 0)),
        (3, "Computer Science",  "Ms. Divya Menon",       "Lab 1",        time(10, 15), time(11, 0)),
        (4, "English",           "Mr. Thomas Rajan",      "Room 202",     time(11, 0),  time(11, 45)),
        (5, "Science",           "Mrs. Lakshmi Nair",     "Room 203",     time(12, 0),  time(12, 45)),
    ],
    "THURSDAY": [
        (1, "Mathematics",       "Mrs. Anitha Sharma",    "Room 201",     time(8, 30),  time(9, 15)),
        (2, "Tamil",             "Mrs. Saranya Krishnan", "Room 205",     time(9, 15),  time(10, 0)),
        (3, "Science",           "Mrs. Lakshmi Nair",     "Room 203",     time(10, 15), time(11, 0)),
        (4, "Social Science",    "Mr. Suresh Pillai",     "Room 204",     time(11, 0),  time(11, 45)),
        (5, "Computer Science",  "Ms. Divya Menon",       "Lab 1",        time(12, 0),  time(12, 45)),
    ],
    "FRIDAY": [
        (1, "English",           "Mr. Thomas Rajan",      "Room 202",     time(8, 30),  time(9, 15)),
        (2, "Mathematics",       "Mrs. Anitha Sharma",    "Room 201",     time(9, 15),  time(10, 0)),
        (3, "Science",           "Mrs. Lakshmi Nair",     "Room 203",     time(10, 15), time(11, 0)),
        (4, "Tamil",             "Mrs. Saranya Krishnan", "Room 205",     time(11, 0),  time(11, 45)),
        (5, "Physical Education","Coach Vijay Kumar",     "Sports Ground",time(12, 0),  time(12, 45)),
    ],
}

# ---------------------------------------------------------------------------
# Public holidays and school events in the date range
# ---------------------------------------------------------------------------
HOLIDAYS = {
    # July 2026
    date(2026, 7, 5):  "Sunday",
    date(2026, 7, 12): "Sunday",
    date(2026, 7, 19): "Sunday",
    date(2026, 7, 26): "Sunday",
    # August 2026
    date(2026, 8, 2):  "Sunday",
    date(2026, 8, 9):  "Sunday",
    date(2026, 8, 16): "Sunday",
    date(2026, 8, 23): "Sunday",
    date(2026, 8, 30): "Sunday",
    # Saturdays (school off)
    date(2026, 7, 4):  "Saturday",
    date(2026, 7, 11): "Saturday",
    date(2026, 7, 18): "Saturday",
    date(2026, 7, 25): "Saturday",
    date(2026, 8, 1):  "Saturday",
    date(2026, 8, 8):  "Saturday",
    date(2026, 8, 22): "Saturday",
    date(2026, 8, 29): "Saturday",
    # Public holidays
    date(2026, 8, 15): "Independence Day",   # already seeded — will skip
}

# Approved leave days (student absent with leave approval)
LEAVE_DAYS = {
    date(2026, 7, 2):  "Medical Leave — Approved",
    date(2026, 7, 16): "Family Function — Approved Leave",
    date(2026, 8, 19): "Medical Leave — Approved",
}

# Uninformed absence days
ABSENT_DAYS = {
    date(2026, 7, 21): "Uninformed Absence",
    date(2026, 8, 18): "Uninformed Absence",
}


class Command(BaseCommand):
    help = (
        "Seeds Class VII-A timetable entries and extends attendance records "
        "for demo student STU2024001 (Alex Johnson) — client presentation data."
    )

    def handle(self, *args, **options):
        self.stdout.write(self.style.MIGRATE_HEADING("\n" + "=" * 60))
        self.stdout.write(self.style.MIGRATE_HEADING(
            "  E-Campus Demo Data: Timetable + Attendance Seeder"
        ))
        self.stdout.write(self.style.MIGRATE_HEADING("=" * 60 + "\n"))

        # ------------------------------------------------------------------
        # 1. Locate the demo student
        # ------------------------------------------------------------------
        try:
            user = User.objects.get(admission_number="STU2024001")
        except User.DoesNotExist:
            self.stderr.write(self.style.ERROR(
                "❌  Student STU2024001 not found. "
                "Run `python manage.py create_test_student` first."
            ))
            return

        try:
            profile = user.student_profile
        except StudentProfile.DoesNotExist:
            self.stderr.write(self.style.ERROR(
                "❌  StudentProfile for STU2024001 not found."
            ))
            return

        self.stdout.write(
            f"  Student  : {user.full_name} ({user.admission_number})\n"
            f"  Class    : {profile.class_name} / Section {profile.section}\n"
            f"  Acad. Yr : {profile.academic_year}\n"
        )

        # Ensure student profile has the correct class/section
        if profile.class_name != "VII" or profile.section != "A":
            self.stdout.write(self.style.WARNING(
                f"  [WARN] Profile has class={profile.class_name}, section={profile.section}. "
                "Updating to VII / A ..."
            ))
            profile.class_name = "VII"
            profile.section = "A"
            profile.academic_year = "2026-2027"
            profile.save(update_fields=["class_name", "section", "academic_year"])
            self.stdout.write(self.style.SUCCESS("  [OK] Profile updated to VII-A."))

        # ------------------------------------------------------------------
        # 2. Seed Timetable Entries - Class VII / Section A / 2026-2027
        # ------------------------------------------------------------------
        self.stdout.write(self.style.MIGRATE_HEADING(
            "\n  -- PART 1: Timetable (Class VII-A, 2026-2027) --\n"
        ))

        tt_created = 0
        tt_updated = 0

        for day_name, periods in TIMETABLE_SCHEDULE.items():
            for p_num, subj, teacher, room, s_time, e_time in periods:
                _, created = TimetableEntry.objects.update_or_create(
                    class_name="VII",
                    section="A",
                    academic_year="2026-2027",
                    day_of_week=day_name,
                    period_number=p_num,
                    defaults={
                        "subject": subj,
                        "teacher": teacher,
                        "room_number": room,
                        "start_time": s_time,
                        "end_time": e_time,
                        "is_active": True,
                    },
                )
                if created:
                    tt_created += 1
                    verb = "  [CREATE]"
                else:
                    tt_updated += 1
                    verb = "  [UPDATE]"

                self.stdout.write(
                    f"{verb} {day_name:<12} P{p_num} "
                    f"{s_time.strftime('%H:%M')}-{e_time.strftime('%H:%M')}  "
                    f"{subj:<22}  {teacher}"
                )

        self.stdout.write(self.style.SUCCESS(
            f"\n  [OK] Timetable: {tt_created} created, {tt_updated} updated "
            f"(total {tt_created + tt_updated} entries for Class VII-A)\n"
        ))

        # ------------------------------------------------------------------
        # 3. Seed Attendance - July 2026 + Aug 16-31, 2026
        #    (Jun 1-Aug 15 already seeded by create_test_student)
        # ------------------------------------------------------------------
        self.stdout.write(self.style.MIGRATE_HEADING(
            "  -- PART 2: Attendance (July 2026 + Aug 16-31, 2026) --\n"
        ))

        att_ranges = [
            (date(2026, 7, 1),  date(2026, 7, 31)),
            (date(2026, 8, 16), date(2026, 8, 20)),   # up to today (Aug 20)
        ]

        att_created = 0
        att_skipped = 0

        for range_start, range_end in att_ranges:
            current = range_start
            while current <= range_end:
                # Determine status
                if current in HOLIDAYS:
                    att_status = Attendance.Status.HOLIDAY
                    desc = HOLIDAYS[current]
                elif current.weekday() == 6:          # Sunday catch-all
                    att_status = Attendance.Status.HOLIDAY
                    desc = "Sunday"
                elif current in LEAVE_DAYS:
                    att_status = Attendance.Status.LEAVE
                    desc = LEAVE_DAYS[current]
                elif current in ABSENT_DAYS:
                    att_status = Attendance.Status.ABSENT
                    desc = ABSENT_DAYS[current]
                else:
                    att_status = Attendance.Status.PRESENT
                    desc = None

                _, created = Attendance.objects.get_or_create(
                    student=profile,
                    date=current,
                    defaults={"status": att_status, "description": desc},
                )

                verb = "  [CREATE]" if created else "  [SKIP]  "
                self.stdout.write(
                    f"{verb} {current.strftime('%Y-%m-%d')}  "
                    f"{current.strftime('%A'):<10}  "
                    f"{att_status:<8}  {desc or ''}"
                )
                if created:
                    att_created += 1
                else:
                    att_skipped += 1

                current += timedelta(days=1)

        # ------------------------------------------------------------------
        # 4. Compute final attendance summary for the report
        # ------------------------------------------------------------------
        all_records = Attendance.objects.filter(student=profile)
        present  = all_records.filter(status=Attendance.Status.PRESENT).count()
        absent   = all_records.filter(status=Attendance.Status.ABSENT).count()
        leave    = all_records.filter(status=Attendance.Status.LEAVE).count()
        holiday  = all_records.filter(status=Attendance.Status.HOLIDAY).count()
        working  = present + absent + leave
        eval_tot = present + absent
        pct = round(present / eval_tot * 100, 1) if eval_tot > 0 else 100.0

        self.stdout.write(self.style.SUCCESS(
            f"\n  [OK] Attendance: {att_created} new records created, "
            f"{att_skipped} already existed (skipped)\n"
        ))

        # ------------------------------------------------------------------
        # 5. Final summary report
        # ------------------------------------------------------------------
        self.stdout.write(self.style.MIGRATE_HEADING("=" * 60))
        self.stdout.write(self.style.SUCCESS("  [DONE] Demo Data Seeding Complete!\n"))
        self.stdout.write(f"  Student           : {user.full_name} ({user.admission_number})")
        self.stdout.write(f"  Class / Section   : {profile.class_name} / {profile.section}")
        self.stdout.write(f"  Academic Year     : {profile.academic_year}")
        self.stdout.write("")
        self.stdout.write(f"  Timetable entries : {tt_created + tt_updated} total (Class VII-A, Mon-Fri)")
        self.stdout.write("")
        self.stdout.write(f"  Attendance Summary (all records):")
        self.stdout.write(f"    Present         : {present} days")
        self.stdout.write(f"    Absent          : {absent} days")
        self.stdout.write(f"    Leave           : {leave} days")
        self.stdout.write(f"    Holiday/Sunday  : {holiday} days")
        self.stdout.write(f"    Working Days    : {working}")
        self.stdout.write(f"    Attendance %    : {pct}%")
        self.stdout.write("")
        self.stdout.write(
            "  API Endpoints to verify:\n"
            "    GET /api/timetable/me/\n"
            "    GET /api/attendance/me/"
        )
        self.stdout.write(self.style.MIGRATE_HEADING("=" * 60 + "\n"))
