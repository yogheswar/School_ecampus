"""
Management command: create_test_announcements

Creates 4 test students and 5 targeted announcements to validate
Module 6 announcement visibility / targeting logic.

Usage:
    python manage.py create_test_announcements

Test Students Created:
    STU_VIA    (Class VI-A)   password: Test@1234
    STU_VIIA   (Class VII-A)  password: Test@1234
    STU_VIIB   (Class VII-B)  password: Test@1234
    STU_VIIIA  (Class VIII-A) password: Test@1234

Test Announcements Created:
    1. Class VI announcement     (CLASS,   VI)
    2. Class VII announcement    (CLASS,   VII)
    3. Class VII-A announcement  (SECTION, VII, A)
    4. Class VII-B announcement  (SECTION, VII, B)
    5. School-wide announcement  (SCHOOL_WIDE)

Expected visibility results:
    VI-A   → #1 (VI class) + #5 (school-wide)              = 2 announcements
    VII-A  → #2 (VII class) + #3 (VII-A section) + #5      = 3 announcements
    VII-B  → #2 (VII class) + #4 (VII-B section) + #5      = 3 announcements
    VIII-A → #5 (school-wide only)                          = 1 announcement

The command also runs a live Django ORM query test and prints pass/fail results.
"""

from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.db.models import Q
from apps.accounts.models import StudentProfile
from apps.announcements.models import Announcement

User = get_user_model()

# ---------------------------------------------------------------------------
# Test student definitions
# ---------------------------------------------------------------------------
TEST_STUDENTS = [
    {
        "admission_number": "STU_VIA",
        "first_name": "Riya",
        "last_name": "Sharma",
        "class_name": "VI",
        "section": "A",
    },
    {
        "admission_number": "STU_VIIA",
        "first_name": "Arjun",
        "last_name": "Mehta",
        "class_name": "VII",
        "section": "A",
    },
    {
        "admission_number": "STU_VIIB",
        "first_name": "Priya",
        "last_name": "Nair",
        "class_name": "VII",
        "section": "B",
    },
    {
        "admission_number": "STU_VIIIA",
        "first_name": "Karan",
        "last_name": "Patel",
        "class_name": "VIII",
        "section": "A",
    },
]

# ---------------------------------------------------------------------------
# Test announcement definitions
# ---------------------------------------------------------------------------
TEST_ANNOUNCEMENTS = [
    {
        "title": "[TEST] Class VI Parent Meeting",
        "description": "This is a test announcement for Class VI students only.",
        "published_by": "Class VI Class Teacher",
        "target_type": Announcement.TargetType.CLASS,
        "target_class": "VI",
        "target_section": None,
    },
    {
        "title": "[TEST] Class VII Science Project Submission",
        "description": "This is a test announcement for all Class VII students.",
        "published_by": "Science Department",
        "target_type": Announcement.TargetType.CLASS,
        "target_class": "VII",
        "target_section": None,
    },
    {
        "title": "[TEST] Class VII-A Parent-Teacher Meeting",
        "description": "This is a test announcement for Class VII Section A students only.",
        "published_by": "Class VII-A Class Teacher",
        "target_type": Announcement.TargetType.SECTION,
        "target_class": "VII",
        "target_section": "A",
    },
    {
        "title": "[TEST] Class VII-B Exam Schedule",
        "description": "This is a test announcement for Class VII Section B students only.",
        "published_by": "Class VII-B Class Teacher",
        "target_type": Announcement.TargetType.SECTION,
        "target_class": "VII",
        "target_section": "B",
    },
    {
        "title": "[TEST] Annual Sports Day - School Wide",
        "description": "This is a test school-wide announcement visible to all students.",
        "published_by": "School Administration",
        "target_type": Announcement.TargetType.SCHOOL_WIDE,
        "target_class": None,
        "target_section": None,
    },
]

# ---------------------------------------------------------------------------
# Expected results per student (announcement titles they should receive)
# ---------------------------------------------------------------------------
EXPECTED_RESULTS = {
    "STU_VIA": {
        "class_name": "VI",
        "section": "A",
        "expected_titles": {
            "[TEST] Class VI Parent Meeting",
            "[TEST] Annual Sports Day - School Wide",
        },
        "must_not_see": {
            "[TEST] Class VII Science Project Submission",
            "[TEST] Class VII-A Parent-Teacher Meeting",
            "[TEST] Class VII-B Exam Schedule",
        },
    },
    "STU_VIIA": {
        "class_name": "VII",
        "section": "A",
        "expected_titles": {
            "[TEST] Class VII Science Project Submission",
            "[TEST] Class VII-A Parent-Teacher Meeting",
            "[TEST] Annual Sports Day - School Wide",
        },
        "must_not_see": {
            "[TEST] Class VI Parent Meeting",
            "[TEST] Class VII-B Exam Schedule",
        },
    },
    "STU_VIIB": {
        "class_name": "VII",
        "section": "B",
        "expected_titles": {
            "[TEST] Class VII Science Project Submission",
            "[TEST] Class VII-B Exam Schedule",
            "[TEST] Annual Sports Day - School Wide",
        },
        "must_not_see": {
            "[TEST] Class VI Parent Meeting",
            "[TEST] Class VII-A Parent-Teacher Meeting",
        },
    },
    "STU_VIIIA": {
        "class_name": "VIII",
        "section": "A",
        "expected_titles": {
            "[TEST] Annual Sports Day - School Wide",
        },
        "must_not_see": {
            "[TEST] Class VI Parent Meeting",
            "[TEST] Class VII Science Project Submission",
            "[TEST] Class VII-A Parent-Teacher Meeting",
            "[TEST] Class VII-B Exam Schedule",
        },
    },
}


def get_announcements_for_student(student_class, student_section):
    """
    Mirrors the exact filter logic from StudentAnnouncementsView.
    Used for ORM-level test verification.
    """
    q_school_wide = Q(target_type=Announcement.TargetType.SCHOOL_WIDE)

    q_class = Q(target_type=Announcement.TargetType.CLASS) & Q(
        target_class__iexact=student_class
    )

    q_section = (
        Q(target_type=Announcement.TargetType.SECTION)
        & Q(target_class__iexact=student_class)
        & Q(target_section__iexact=student_section)
    )

    return (
        Announcement.objects.filter(is_published=True)
        .filter(q_school_wide | q_class | q_section)
        .distinct()
        .order_by("-published_at", "-id")
    )


class Command(BaseCommand):
    help = (
        "Creates 4 test students and 5 targeted announcements, "
        "then runs live ORM filter tests to verify Module 6 targeting logic."
    )

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS("=" * 60))
        self.stdout.write(self.style.SUCCESS("MODULE 6 — ANNOUNCEMENT TARGETING TEST"))
        self.stdout.write(self.style.SUCCESS("=" * 60))

        # ------------------------------------------------------------------
        # Create test students
        # ------------------------------------------------------------------
        self.stdout.write("\n[1/3] Creating test students...")
        for stu in TEST_STUDENTS:
            user, user_created = User.objects.get_or_create(
                admission_number=stu["admission_number"],
                defaults={
                    "first_name": stu["first_name"],
                    "last_name": stu["last_name"],
                    "role": "STUDENT",
                    "is_active": True,
                },
            )
            if user_created:
                user.set_password("Test@1234")
                user.save()

            profile, _ = StudentProfile.objects.get_or_create(user=user)
            profile.class_name = stu["class_name"]
            profile.section = stu["section"]
            profile.academic_year = "2026-2027"
            profile.save()

            status_label = "created" if user_created else "updated"
            self.stdout.write(
                f"  [OK] {stu['admission_number']:12s} -> Class {stu['class_name']}-{stu['section']} ({status_label})"
            )

        # ------------------------------------------------------------------
        # Create test announcements
        # ------------------------------------------------------------------
        self.stdout.write("\n[2/3] Creating test announcements...")
        for anc in TEST_ANNOUNCEMENTS:
            obj, created = Announcement.objects.update_or_create(
                title=anc["title"],
                defaults={
                    "description": anc["description"],
                    "published_by": anc["published_by"],
                    "target_type": anc["target_type"],
                    "target_class": anc["target_class"],
                    "target_section": anc["target_section"],
                    "academic_year": "2026-2027",
                    "is_published": True,
                },
            )
            target_label = obj.get_target_badge()
            status_label = "created" if created else "updated"
            self.stdout.write(f"  [OK] [{target_label:15s}] {obj.title} ({status_label})")

        # ------------------------------------------------------------------
        # Run ORM-level visibility tests
        # ------------------------------------------------------------------
        self.stdout.write("\n[3/3] Running visibility filter tests...")
        self.stdout.write("-" * 60)

        all_passed = True
        total_tests = 0
        passed_tests = 0

        for admission_number, spec in EXPECTED_RESULTS.items():
            student_class = spec["class_name"]
            student_section = spec["section"]
            expected = spec["expected_titles"]
            must_not_see = spec["must_not_see"]

            qs = get_announcements_for_student(student_class, student_section)
            # Filter only the [TEST] announcements for clean verification
            qs = qs.filter(title__startswith="[TEST]")
            received_titles = set(qs.values_list("title", flat=True))

            self.stdout.write(
                f"  Student: {admission_number} (Class {student_class}-{student_section})"
            )
            self.stdout.write(f"  Received {len(received_titles)} announcement(s):")
            for t in sorted(received_titles):
                self.stdout.write(f"    - {t}")

            # Check expected titles are present
            for title in expected:
                total_tests += 1
                if title in received_titles:
                    passed_tests += 1
                    self.stdout.write(self.style.SUCCESS(f"    [PASS] Should see: {title}"))
                else:
                    all_passed = False
                    self.stdout.write(self.style.ERROR(f"    [FAIL] Missing: {title}"))

            # Check must-not-see titles are absent
            for title in must_not_see:
                total_tests += 1
                if title not in received_titles:
                    passed_tests += 1
                    self.stdout.write(self.style.SUCCESS(f"    [PASS] Correctly hidden: {title}"))
                else:
                    all_passed = False
                    self.stdout.write(self.style.ERROR(f"    [FAIL] LEAKED to student: {title}"))

        # ------------------------------------------------------------------
        # Summary
        # ------------------------------------------------------------------
        self.stdout.write("\n" + "=" * 60)
        if all_passed:
            self.stdout.write(
                self.style.SUCCESS(
                    f"ALL TESTS PASSED  ({passed_tests}/{total_tests} checks)"
                )
            )
            self.stdout.write(self.style.SUCCESS("Module 6 announcement targeting is CORRECT."))
        else:
            self.stdout.write(
                self.style.ERROR(
                    f"SOME TESTS FAILED  ({passed_tests}/{total_tests} checks passed)"
                )
            )
            self.stdout.write(self.style.ERROR("Review the filter logic in views.py."))
        self.stdout.write("=" * 60)
        self.stdout.write(
            "\nTest student credentials (all use password: Test@1234):"
        )
        for stu in TEST_STUDENTS:
            self.stdout.write(
                f"  {stu['admission_number']:12s} -> Class {stu['class_name']}-{stu['section']}"
            )
        self.stdout.write("")
