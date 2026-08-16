"""
Management command: create_test_student

Creates a real student record in PostgreSQL for local development and testing.

Usage:
    python manage.py create_test_student

This creates:
    Admission Number: STU2024001
    Password:         Test@1234
    Name:             Alex Johnson
    Role:             STUDENT

The command is idempotent — running it multiple times will not create duplicates.
"""

from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.accounts.models import StudentProfile, StudentFamilyDetails, Attendance

User = get_user_model()

TEST_STUDENT = {
    "admission_number": "STU2024001",
    "password": "Test@1234",
    "first_name": "Alex",
    "last_name": "Johnson",
    "email": "alex.johnson@ecampus.edu",
    "role": "STUDENT",
}


class Command(BaseCommand):
    help = "Creates a test student record in PostgreSQL for development."

    def handle(self, *args, **options):
        admission_number = TEST_STUDENT["admission_number"]

        # Create or fetch the user
        user, created = User.objects.get_or_create(
            admission_number=admission_number,
            defaults={
                "first_name": TEST_STUDENT["first_name"],
                "last_name": TEST_STUDENT["last_name"],
                "email": TEST_STUDENT["email"],
                "role": TEST_STUDENT["role"],
                "is_active": True,
            },
        )
        if created:
            user.set_password(TEST_STUDENT["password"])
            user.save()

        # Create or update associated StudentProfile
        profile, _ = StudentProfile.objects.get_or_create(user=user)
        profile.student_id = "SID-2024-001"
        profile.application_number = "APP20249821"
        profile.roll_number = "24IT001"
        profile.class_name = "VII"
        profile.section = "A"
        profile.academic_year = "2026-2027"
        profile.batch = "2024-2026"
        profile.date_of_birth = "2006-11-23"
        profile.gender = "Male"
        profile.blood_group = "A1+"
        profile.date_of_admission = "2024-06-15"
        profile.student_status = "Active"
        profile.school_name = "St. Xavier Higher Secondary School"
        profile.course_program = "Higher Secondary Science (PCM)"
        profile.medium_of_instruction = "English"

        # Communication
        profile.personal_email = "alex.personal@gmail.com"
        profile.student_mobile = "+1 (555) 012-3456"
        profile.alternate_mobile = "+1 (555) 987-6543"
        profile.permanent_address = "742 Evergreen Terrace, Springfield, OR 97477"
        profile.current_address = "742 Evergreen Terrace, Springfield, OR 97477"
        profile.city = "Springfield"
        profile.state = "Oregon"
        profile.country = "United States"
        profile.pincode = "97477"
        profile.emergency_contact_number = "+1 (555) 019-2834"

        # School & Other
        profile.previous_school = "Springfield Middle School"
        profile.previous_class = "Class X"
        profile.tc_number = "TC-2024-8891"
        profile.admission_category = "General"
        profile.student_type = "Day Scholar"
        profile.transport_route = "Route 4 - North Sector"
        profile.bus_number = "BUS-12"
        profile.house_team = "Blue House (Spartans)"
        profile.class_teacher = "Dr. Sarah Jenkins"
        profile.languages_known = "English, Spanish, French"
        profile.nationality = "American"
        profile.mother_tongue = "English"
        profile.library_id = "LIB-2024-001"
        profile.fee_category = "Standard"
        profile.scholarship_status = "Merit Scholarship (25%)"
        profile.special_category = "None"
        profile.remarks = "Consistently high academic standing"

        # Fallback legacy fields
        profile.parent_name = "Robert Johnson"
        profile.parent_contact = "+1 (555) 019-2834"
        profile.address = "742 Evergreen Terrace, Springfield, OR 97477"
        profile.save()

        # Create or update Family Details
        family, _ = StudentFamilyDetails.objects.get_or_create(profile=profile)
        family.father_name = "Robert Johnson"
        family.mother_name = "Eleanor Johnson"
        family.guardian_name = None
        family.father_occupation = "Software Architect"
        family.mother_occupation = "Civil Engineer"
        family.guardian_occupation = None
        family.father_mobile = "+1 (555) 019-2834"
        family.mother_mobile = "+1 (555) 019-2835"
        family.guardian_mobile = None
        family.parent_email = "robert.johnson@example.com"
        family.alternate_parent_email = "eleanor.johnson@example.com"
        family.emergency_contact_name = "Robert Johnson"
        family.emergency_contact_relationship = "Father"
        family.parent_address = "742 Evergreen Terrace, Springfield, OR 97477"
        family.guardian_address = None
        family.save()

        # Seed Day-Based Attendance Records (June 1, 2026 to August 15, 2026)
        from datetime import date, timedelta

        start_date = date(2026, 6, 1)
        end_date = date(2026, 8, 15)
        current_d = start_date

        created_count = 0
        while current_d <= end_date:
            # Check weekday: 5 = Saturday, 6 = Sunday
            weekday = current_d.weekday()
            
            if weekday == 6:  # Sunday
                status = Attendance.Status.HOLIDAY
                desc = "Sunday"
            elif weekday == 5 and current_d.day <= 14:  # Second Saturday
                status = Attendance.Status.HOLIDAY
                desc = "Second Saturday"
            elif current_d in [date(2026, 8, 15)]:  # Independence Day
                status = Attendance.Status.HOLIDAY
                desc = "Independence Day"
            elif current_d in [date(2026, 6, 18), date(2026, 7, 24)]:
                status = Attendance.Status.ABSENT
                desc = "Uninformed Absence"
            elif current_d in [date(2026, 6, 10), date(2026, 7, 12), date(2026, 8, 5)]:
                status = Attendance.Status.LEAVE
                desc = "Medical Leave / Approved"
            else:
                status = Attendance.Status.PRESENT
                desc = None

            Attendance.objects.update_or_create(
                student=profile,
                date=current_d,
                defaults={"status": status, "description": desc},
            )
            created_count += 1
            current_d += timedelta(days=1)

        # Seed Timetable Entries for Class XI, Section A
        from datetime import time
        from apps.accounts.models import TimetableEntry

        timetable_schedule = {
            "MONDAY": [
                (1, "Mathematics", "Mr. Kumar", "101", time(9, 0), time(9, 45)),
                (2, "Physics", "Ms. Priya", "102", time(9, 45), time(10, 30)),
                (3, "Chemistry", "Dr. Robert Vance", "103", time(10, 45), time(11, 30)),
                (4, "English Literature", "Mrs. Evelyn Carter", "104", time(11, 30), time(12, 15)),
                (5, "Computer Science", "Mr. David Miller", "Lab 3", time(13, 0), time(13, 45)),
                (6, "Physical Education", "Coach Anderson", "Sports Complex", time(13, 45), time(14, 30)),
            ],
            "TUESDAY": [
                (1, "Physics", "Ms. Priya", "102", time(9, 0), time(9, 45)),
                (2, "Chemistry", "Dr. Robert Vance", "103", time(9, 45), time(10, 30)),
                (3, "Mathematics", "Mr. Kumar", "101", time(10, 45), time(11, 30)),
                (4, "Computer Science", "Mr. David Miller", "Lab 3", time(11, 30), time(12, 15)),
                (5, "English Literature", "Mrs. Evelyn Carter", "104", time(13, 0), time(13, 45)),
                (6, "Mathematics Lab", "Mr. Kumar", "Lab 1", time(13, 45), time(14, 30)),
            ],
            "WEDNESDAY": [
                (1, "Chemistry", "Dr. Robert Vance", "103", time(9, 0), time(9, 45)),
                (2, "Mathematics", "Mr. Kumar", "101", time(9, 45), time(10, 30)),
                (3, "Physics Lab", "Ms. Priya", "Physics Lab", time(10, 45), time(11, 30)),
                (4, "Physics Lab", "Ms. Priya", "Physics Lab", time(11, 30), time(12, 15)),
                (5, "Computer Science", "Mr. David Miller", "Lab 3", time(13, 0), time(13, 45)),
                (6, "Library & Research", "Mrs. Evelyn Carter", "Library", time(13, 45), time(14, 30)),
            ],
            "THURSDAY": [
                (1, "Mathematics", "Mr. Kumar", "101", time(9, 0), time(9, 45)),
                (2, "English Literature", "Mrs. Evelyn Carter", "104", time(9, 45), time(10, 30)),
                (3, "Physics", "Ms. Priya", "102", time(10, 45), time(11, 30)),
                (4, "Chemistry Lab", "Dr. Robert Vance", "Chem Lab", time(11, 30), time(12, 15)),
                (5, "Chemistry Lab", "Dr. Robert Vance", "Chem Lab", time(13, 0), time(13, 45)),
                (6, "Physical Education", "Coach Anderson", "Sports Complex", time(13, 45), time(14, 30)),
            ],
            "FRIDAY": [
                (1, "Computer Science", "Mr. David Miller", "Lab 3", time(9, 0), time(9, 45)),
                (2, "Computer Science Lab", "Mr. David Miller", "Lab 3", time(9, 45), time(10, 30)),
                (3, "Mathematics", "Mr. Kumar", "101", time(10, 45), time(11, 30)),
                (4, "Physics", "Ms. Priya", "102", time(11, 30), time(12, 15)),
                (5, "Chemistry", "Dr. Robert Vance", "103", time(13, 0), time(13, 45)),
                (6, "Value Education", "Dr. Sarah Jenkins", "101", time(13, 45), time(14, 30)),
            ],
            "SATURDAY": [
                (1, "Mathematics", "Mr. Kumar", "101", time(9, 0), time(9, 45)),
                (2, "Physics Revision", "Ms. Priya", "102", time(9, 45), time(10, 30)),
                (3, "Chemistry Quiz", "Dr. Robert Vance", "103", time(10, 45), time(11, 30)),
                (4, "Co-Curricular Activity", "Dr. Sarah Jenkins", "Auditorium", time(11, 30), time(12, 15)),
            ],
        }

        tt_count = 0
        for day_name, periods in timetable_schedule.items():
            for p_num, subj, t_name, r_num, s_time, e_time in periods:
                TimetableEntry.objects.update_or_create(
                    class_name="XI",
                    section="A",
                    academic_year="2026-2027",
                    day_of_week=day_name,
                    period_number=p_num,
                    defaults={
                        "subject": subj,
                        "teacher": t_name,
                        "room_number": r_num,
                        "start_time": s_time,
                        "end_time": e_time,
                        "is_active": True,
                    },
                )
                tt_count += 1

        # Seed Result Entries for student (Theory + Practical Support)
        from apps.results.models import Result

        results_data = {
            "UNIT_TEST": [
                # (Subject, Has_Practical, Theory_Marks, Theory_Max, Practical_Marks, Practical_Max, Remarks)
                ("Mathematics", False, 45.0, 50.0, None, None, "Outstanding problem solving"),
                ("Physics", True, 30.0, 35.0, 14.0, 15.0, "Good conceptual grasp"),
                ("Chemistry", True, 32.0, 35.0, 13.0, 15.0, "Excellent practical understanding"),
                ("English Literature", False, 42.0, 50.0, None, None, "Very good essay writing"),
                ("Computer Science", True, 34.0, 35.0, 14.0, 15.0, "Flawless programming logic"),
            ],
            "QUARTERLY": [
                ("Mathematics", False, 88.0, 100.0, None, None, "Distinction"),
                ("Physics", True, 58.0, 70.0, 24.0, 30.0, "Very Good"),
                ("Chemistry", True, 64.0, 70.0, 27.0, 30.0, "Top Scorer"),
                ("English Literature", False, 80.0, 100.0, None, None, "Strong analytical skills"),
                ("Computer Science", True, 67.0, 70.0, 28.0, 30.0, "Class Topper"),
            ],
            "HALF_YEARLY": [
                ("Mathematics", False, 92.0, 100.0, None, None, "Outstanding performance"),
                ("Physics", True, 61.0, 70.0, 24.0, 30.0, "Excellent grasp of mechanics"),
                ("Chemistry", True, 62.0, 70.0, 27.0, 30.0, "Strong organic chemistry skills"),
                ("English Literature", False, 83.0, 100.0, None, None, "Well structured arguments"),
                ("Computer Science", True, 68.0, 70.0, 28.0, 30.0, "Exceptional project submission"),
            ],
            "ANNUAL": [
                ("Mathematics", False, 85.0, 100.0, None, None, "School Honors"),
                ("Physics", True, 65.0, 70.0, 27.0, 30.0, "High distinction"),
                ("Chemistry", True, 68.0, 70.0, 26.0, 30.0, "Outstanding in theory & lab"),
                ("English Literature", False, 86.0, 100.0, None, None, "First class performance"),
                ("Computer Science", True, 66.0, 70.0, 29.0, 30.0, "Perfect technical execution"),
            ],
        }

        res_count = 0
        for exam_type, subject_list in results_data.items():
            for subj, has_prac, t_obt, t_max, p_obt, p_max, rem in subject_list:
                Result.objects.update_or_create(
                    student=profile,
                    academic_year="2026-2027",
                    exam_type=exam_type,
                    subject=subj,
                    defaults={
                        "has_practical": has_prac,
                        "theory_marks": t_obt,
                        "theory_max_marks": t_max,
                        "practical_marks": p_obt,
                        "practical_max_marks": p_max,
                        "remarks": rem,
                        "published": True,
                    },
                )
                res_count += 1

        # Helper to construct a valid 1-page PDF binary document
        def generate_valid_pdf(header_title, body_text):
            # Escape parenthesis for PDF string literals
            clean_title = header_title.replace("(", "\\(").replace(")", "\\)")
            clean_text = body_text.replace("(", "\\(").replace(")", "\\)")
            stream_text = f"BT /F1 14 Tf 50 720 Td ({clean_title}) Tj 0 -30 Td /F1 10 Tf ({clean_text}) Tj ET"
            stream_len = len(stream_text)
            
            pdf_str = (
                "%PDF-1.4\n"
                "1 0 obj\n"
                "<< /Type /Catalog /Pages 2 0 R >>\n"
                "endobj\n"
                "2 0 obj\n"
                "<< /Type /Pages /Kids [3 0 R] /Count 1 >>\n"
                "endobj\n"
                "3 0 obj\n"
                "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\n"
                "endobj\n"
                "4 0 obj\n"
                f"<< /Length {stream_len} >>\n"
                "stream\n"
                f"{stream_text}\n"
                "endstream\n"
                "endobj\n"
                "5 0 obj\n"
                "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\n"
                "endobj\n"
                "xref\n"
                "0 6\n"
                "0000000000 65535 f \n"
                "0000000009 00000 n \n"
                "0000000058 00000 n \n"
                "0000000115 00000 n \n"
                "0000000246 00000 n \n"
                "0000000318 00000 n \n"
                "trailer\n"
                "<< /Size 6 /Root 1 0 R >>\n"
                "startxref\n"
                "387\n"
                "%%EOF\n"
            )
            return pdf_str.encode("utf-8")

        # Seed Announcement Entries
        from apps.announcements.models import Announcement
        from django.core.files.base import ContentFile

        announcements_seed = [
            {
                "title": "Independence Day Celebration & Flag Hoisting Notice",
                "description": "Dear Students & Parents,\n\nThe 80th Independence Day celebration will be held at the Main School Auditorium on 15th August 2026 starting at 8:00 AM. Attendance is mandatory for all students in full uniform. Flag hoisting ceremony will be followed by cultural performances and sweet distribution.\n\nRegards,\nSchool Administration",
                "published_by": "School Administration",
                "target_type": Announcement.TargetType.SCHOOL_WIDE,
                "target_class": None,
                "target_section": None,
                "attachment_name": "Independence_Day_Schedule_2026.pdf",
                "attachment_content": generate_valid_pdf(
                    "ST. XAVIER SCHOOL - INDEPENDENCE DAY 2026",
                    "Event Schedule: 8:00 AM Flag Hoisting, 8:30 AM March Past, 9:15 AM Cultural Events."
                ),
            },
            {
                "title": "Annual Sports Day Registration Open",
                "description": "Annual Inter-House Sports Competition registrations are now open for Athletics, Football, Basketball, and Chess. Interested students must register with their respective House Captains or Physical Education Teachers by 25th August 2026.",
                "published_by": "Physical Education Department",
                "target_type": Announcement.TargetType.SCHOOL_WIDE,
                "target_class": None,
                "target_section": None,
                "attachment_name": None,
                "attachment_content": None,
            },
            {
                "title": "Class VII Science & Mathematics Project Exhibition",
                "description": "All Class VII students are required to submit their Working Models and Chart Projects for the Science & Math Exhibition by 30th August 2026. Detailed evaluation rubric is attached herewith for reference.",
                "published_by": "Science & Mathematics Department",
                "target_type": Announcement.TargetType.CLASS,
                "target_class": "VII",
                "target_section": None,
                "attachment_name": "Class_VII_Science_Project_Rubric.pdf",
                "attachment_content": generate_valid_pdf(
                    "CLASS VII SCIENCE & MATH EXHIBITION RUBRIC",
                    "Criteria: Innovation 30%, Working Model 40%, Presentation 20%, Q&A 10%."
                ),
            },
            {
                "title": "Class VII-A Parent-Teacher Meeting Schedule",
                "description": "The Mid-Term Parent-Teacher Interaction for Class VII-A will be conducted on Saturday, 22nd August 2026 from 9:00 AM to 12:30 PM in Room 101. Parents are requested to attend as per the allotted time slots.",
                "published_by": "Class VII-A Class Teacher",
                "target_type": Announcement.TargetType.SECTION,
                "target_class": "VII",
                "target_section": "A",
                "attachment_name": None,
                "attachment_content": None,
            },
            {
                "title": "Class IX Computer Science Laboratory Manual Notice",
                "description": "This notice is exclusively for Class IX students regarding submission of Java Programming lab records.",
                "published_by": "Computer Science Department",
                "target_type": Announcement.TargetType.CLASS,
                "target_class": "IX",
                "target_section": None,
                "attachment_name": None,
                "attachment_content": None,
            },
        ]

        anc_count = 0
        for anc_item in announcements_seed:
            anc_obj, created = Announcement.objects.update_or_create(
                title=anc_item["title"],
                defaults={
                    "description": anc_item["description"],
                    "published_by": anc_item["published_by"],
                    "target_type": anc_item["target_type"],
                    "target_class": anc_item["target_class"],
                    "target_section": anc_item["target_section"],
                    "academic_year": "2026-2027",
                    "is_published": True,
                },
            )
            if anc_item["attachment_name"]:
                if anc_obj.attachment:
                    anc_obj.attachment.delete(save=False)
                anc_obj.attachment.save(
                    anc_item["attachment_name"],
                    ContentFile(anc_item["attachment_content"]),
                    save=True,
                )
            anc_count += 1

        self.stdout.write(self.style.SUCCESS("=" * 50))
        self.stdout.write(self.style.SUCCESS("Test student profile, family, attendance, timetable, results & announcements updated!"))
        self.stdout.write(self.style.SUCCESS("=" * 50))
        self.stdout.write(f"  Admission Number : {admission_number}")
        self.stdout.write(f"  Student ID       : {profile.student_id}")
        self.stdout.write(f"  Name             : {user.full_name}")
        self.stdout.write(f"  Attendance Days  : {created_count} day records seeded")
        self.stdout.write(f"  Timetable Entries: {tt_count} period slots seeded for Class XI-A")
        self.stdout.write(f"  Academic Results : {res_count} subject result entries seeded across 4 exams")
        self.stdout.write(f"  Announcements    : {anc_count} announcements seeded in PostgreSQL")
        self.stdout.write(self.style.SUCCESS("=" * 50))
