"""
Management command: seed_study_materials

Populates rich, realistic sample subjects and study materials across classes
(Class I, V, VII, IX, X) with REAL downloadable sample documents and external reference links.

Usage:
    python manage.py seed_study_materials
"""

import os
from django.core.management.base import BaseCommand
from django.core.files.base import ContentFile
from django.conf import settings
from apps.materials.models import Subject, StudyMaterial


def get_or_create_sample_file(filename, title, content_text):
    """
    Creates a real readable text/PDF sample file and returns a ContentFile.
    """
    content = f"""================================================================================
E-CAMPUS STUDENT PORTAL - STUDY MATERIAL
================================================================================
TITLE:       {title}
FILE:        {filename}
ACADEMIC YR: 2026-2027
PUBLISHED BY: School Academic Department

SUMMARY & CONTENT OVERVIEW:
--------------------------------------------------------------------------------
{content_text}

--------------------------------------------------------------------------------
(C) E-Campus School Management System. Authorized for student learning purposes only.
================================================================================
"""
    return ContentFile(content.encode("utf-8"), name=filename)


SAMPLE_DATA = [
    # -----------------------------------------------------------------------
    # CLASS I
    # -----------------------------------------------------------------------
    {
        "class_name": "I",
        "name": "Mathematics",
        "code": "MTH-01",
        "icon": "calculator",
        "description": "Foundational arithmetic, numbers, counting, and simple shapes.",
        "materials": [
            {
                "category": StudyMaterial.Category.SYLLABUS,
                "title": "Class 1 Mathematics Annual Syllabus",
                "chapter_or_unit": "Full Year Syllabus",
                "description": "Overview of numbers 1-100, basic addition/subtraction, and geometric shapes.",
                "file_name": "Class_1_Mathematics_Syllabus.pdf",
                "file_content": "Term 1: Numbers 1-50, Shapes and Space, Addition up to 20.\nTerm 2: Numbers 51-100, Subtraction, Time, Money, and Patterns.",
            },
            {
                "category": StudyMaterial.Category.TEXTBOOKS_REFERENCES,
                "title": "Math Magic - Class 1 Digital Reader",
                "chapter_or_unit": "Textbook Chapters 1-10",
                "description": "Prescribed textbook reader with illustrated exercises.",
                "external_link": "https://ncert.nic.in/textbook.php?aemh1=0-13",
            },
            {
                "category": StudyMaterial.Category.QUESTION_BANKS,
                "title": "Addition & Subtraction Practice Worksheets",
                "chapter_or_unit": "Unit 2: Simple Operations",
                "description": "Fun illustrated problem sheets for daily home practice.",
                "file_name": "Class_1_Math_Practice_Worksheets.pdf",
                "file_content": "Worksheet 1: Counting with pictures.\nWorksheet 2: Adding single digits.\nWorksheet 3: Subtraction with objects.",
            },
        ],
    },
    {
        "class_name": "I",
        "name": "Environmental Studies",
        "code": "EVS-01",
        "icon": "globe",
        "description": "Our surroundings, animals, plants, family, and nature.",
        "materials": [
            {
                "category": StudyMaterial.Category.SYLLABUS,
                "title": "EVS Class 1 Learning Plan",
                "chapter_or_unit": "Syllabus",
                "description": "Term-wise learning objectives and activity modules.",
                "file_name": "EVS_Class_1_Learning_Plan.pdf",
                "file_content": "Topics: My Body, My Family, Plant Friends, Animals Around Us, Cleanliness & Safety.",
            },
            {
                "category": StudyMaterial.Category.EXTRAS,
                "title": "Animals & Habitats Visual Chart",
                "chapter_or_unit": "Unit 3: Living Things",
                "description": "Color chart explaining domestic and wild animal habitats.",
                "external_link": "https://www.nationalgeographic.com/animals",
            },
        ],
    },

    # -----------------------------------------------------------------------
    # CLASS V
    # -----------------------------------------------------------------------
    {
        "class_name": "V",
        "name": "General Science",
        "code": "SCI-05",
        "icon": "science",
        "description": "Introduction to plant biology, human body systems, forces, and matter.",
        "materials": [
            {
                "category": StudyMaterial.Category.SYLLABUS,
                "title": "Science Curriculum & Assessment Breakdown",
                "chapter_or_unit": "Curriculum",
                "description": "Term 1 and Term 2 syllabus breakdown and marking scheme.",
                "file_name": "Class_5_Science_Syllabus.pdf",
                "file_content": "Unit 1: Plant Reproduction.\nUnit 2: Animals - Habitat and Adaptation.\nUnit 3: Skeletal & Nervous System.\nUnit 4: Food & Health.",
            },
            {
                "category": StudyMaterial.Category.TEXTBOOKS_REFERENCES,
                "title": "Science Explorer Grade 5 Reference Book",
                "chapter_or_unit": "Textbook",
                "description": "Official reference textbook covering all 12 chapters.",
                "external_link": "https://ncert.nic.in/textbook.php?eesp1=0-22",
            },
            {
                "category": StudyMaterial.Category.PREVIOUS_YEAR_QUESTIONS,
                "title": "2024-2025 Annual Examination Question Paper",
                "chapter_or_unit": "Past Papers",
                "description": "Solved past exam paper with answer key and evaluation notes.",
                "file_name": "Class_5_Science_Annual_2025_Solved.pdf",
                "file_content": "Section A: Multiple Choice Questions (20 Marks)\nSection B: Short Answers (30 Marks)\nSection C: Long Answers & Diagrams (30 Marks)",
            },
        ],
    },

    # -----------------------------------------------------------------------
    # CLASS VII (Default Student STU2024001)
    # -----------------------------------------------------------------------
    {
        "class_name": "VII",
        "name": "Mathematics",
        "code": "MTH-07",
        "icon": "calculator",
        "description": "Integers, fractions, decimals, simple equations, geometry, and data handling.",
        "materials": [
            {
                "category": StudyMaterial.Category.ANNOUNCEMENTS_ACTIVITIES,
                "title": "Mathematics Olympiad 2026 Preparation Schedule",
                "chapter_or_unit": "Special Activity",
                "description": "Weekly practice timetable and recommended topic weightages for the upcoming Olympiad.",
                "file_name": "Maths_Olympiad_Schedule_2026.pdf",
                "file_content": "Stage 1: School Level Olympiad (October 2026).\nTopics covered: Number Theory, Geometry, Logic & Reasoning.\nWeekly Practice sessions every Wednesday after school.",
            },
            {
                "category": StudyMaterial.Category.SYLLABUS,
                "title": "Class VII Mathematics Annual Syllabus & Weightage",
                "chapter_or_unit": "Complete Curriculum",
                "description": "Official chapter breakdown, unit-wise marks distribution, and term exam roadmap.",
                "file_name": "Class_7_Maths_Curriculum_2026.pdf",
                "file_content": "Chapter 1: Integers (10 Marks)\nChapter 2: Fractions & Decimals (12 Marks)\nChapter 3: Data Handling (8 Marks)\nChapter 4: Simple Equations (14 Marks)\nChapter 5: Lines & Angles (12 Marks)\nChapter 6: Triangles & Properties (14 Marks)",
            },
            {
                "category": StudyMaterial.Category.TEXTBOOKS_REFERENCES,
                "title": "NCERT Mathematics Class 7 Digital Textbook",
                "chapter_or_unit": "Chapters 1 to 15",
                "description": "Standard prescribed textbook with step-by-step solved examples.",
                "external_link": "https://ncert.nic.in/textbook.php?gemh1=0-15",
            },
            {
                "category": StudyMaterial.Category.PREVIOUS_YEAR_QUESTIONS,
                "title": "2025 Half-Yearly Exam Question Paper & Solutions",
                "chapter_or_unit": "Mid-Term Examination",
                "description": "Complete past year question paper with detailed step-by-step marking schemes.",
                "file_name": "Class_7_Maths_HalfYearly_2025_Solved.pdf",
                "file_content": "Includes 30 solved questions covering Chapters 1 to 7 with step-by-step solutions and marks breakdown.",
            },
            {
                "category": StudyMaterial.Category.PREVIOUS_YEAR_QUESTIONS,
                "title": "2024 Annual Examination Final Paper",
                "chapter_or_unit": "Annual Examination",
                "description": "Official annual exam paper for comprehensive revision.",
                "file_name": "Class_7_Maths_Annual_2024_Paper.pdf",
                "file_content": "Full 80-mark question paper with sections A, B, C, and D for standard exam practice.",
            },
            {
                "category": StudyMaterial.Category.QUESTION_BANKS,
                "title": "Chapter 4: Simple Equations - 100 Practice Problems",
                "chapter_or_unit": "Chapter 4: Simple Equations",
                "description": "Graded problem set ranging from basic word problems to advanced linear equations.",
                "file_name": "Simple_Equations_Question_Bank.pdf",
                "file_content": "Part 1: Solving linear equations (30 questions)\nPart 2: Word problem formulations (40 questions)\nPart 3: Advanced challenge problems (30 questions)",
            },
            {
                "category": StudyMaterial.Category.QUESTION_BANKS,
                "title": "Fractions, Decimals & Integers Practice Bank",
                "chapter_or_unit": "Units 1 & 2",
                "description": "Comprehensive question bank with multiple choice questions and detailed answers.",
                "file_name": "Fractions_Decimals_Practice_Bank.pdf",
                "file_content": "150 multiple choice questions with answer key and detailed explanations.",
            },
            {
                "category": StudyMaterial.Category.EXTRAS,
                "title": "Algebraic Identities & Geometry Formula Cheat Sheet",
                "chapter_or_unit": "Quick Reference",
                "description": "One-page quick formula guide for rapid revision before examinations.",
                "file_name": "Maths_Formula_CheatSheet_Class7.pdf",
                "file_content": "Key Formulas:\n1. Area of Triangle = 1/2 * base * height\n2. Area of Parallelogram = base * height\n3. Circumference of Circle = 2 * pi * r\n4. Area of Circle = pi * r^2\n5. Simple Interest = (P * R * T) / 100",
            },
            {
                "category": StudyMaterial.Category.EXTRAS,
                "title": "Khan Academy Interactive Practice Portal",
                "chapter_or_unit": "Online Learning",
                "description": "Video lessons and adaptive quizzes for Class 7 Mathematics topics.",
                "external_link": "https://www.khanacademy.org/math/in-in-class-7th-math-cbse",
            },
        ],
    },
    {
        "class_name": "VII",
        "name": "Science",
        "code": "SCI-07",
        "icon": "science",
        "description": "Nutrition in living organisms, heat, acids and bases, motion, and light.",
        "materials": [
            {
                "category": StudyMaterial.Category.ANNOUNCEMENTS_ACTIVITIES,
                "title": "Annual Science Fair 2026 - Project Guidelines & Rubric",
                "chapter_or_unit": "Exhibition Activity",
                "description": "Guidelines for model preparation, safety requirements, and submission deadlines.",
                "file_name": "Science_Fair_2026_Project_Guidelines.pdf",
                "file_content": "Guidelines for Class 7 Working Models.\nCategories: Green Energy, Water Conservation, Robotics, Biology Models.\nSubmission Deadline: 15-September-2026.",
            },
            {
                "category": StudyMaterial.Category.SYLLABUS,
                "title": "Class VII Science Syllabus & Practical Demo Topics",
                "chapter_or_unit": "Complete Curriculum",
                "description": "Term 1 and Term 2 chapter sequence and classroom demonstration plan.",
                "file_name": "Class_7_Science_Curriculum_2026.pdf",
                "file_content": "Term 1: Nutrition in Plants, Nutrition in Animals, Heat, Acids Bases & Salts, Physical & Chemical Changes.\nTerm 2: Respiration, Transportation, Reproduction in Plants, Motion & Time, Electric Current, Light.",
            },
            {
                "category": StudyMaterial.Category.TEXTBOOKS_REFERENCES,
                "title": "NCERT Science Class 7 Companion Reader",
                "chapter_or_unit": "Full Textbook",
                "description": "Standard digital textbook with diagrams, activities, and end-of-chapter exercises.",
                "external_link": "https://ncert.nic.in/textbook.php?gesc1=0-18",
            },
            {
                "category": StudyMaterial.Category.PREVIOUS_YEAR_QUESTIONS,
                "title": "2024-2025 Quarterly & Half-Yearly Science Papers",
                "chapter_or_unit": "Term Examinations",
                "description": "Compilation of solved question papers covering Physics, Chemistry, and Biology sections.",
                "file_name": "Class_7_Science_Solved_Papers_2025.pdf",
                "file_content": "Solved exam papers with model answers, labeled diagrams, and examiner tips.",
            },
            {
                "category": StudyMaterial.Category.QUESTION_BANKS,
                "title": "Nutrition in Plants & Animals Objective Question Bank",
                "chapter_or_unit": "Chapters 1 & 2",
                "description": "Assertion-reason questions, diagram labeling, and short answer questions.",
                "file_name": "Nutrition_Question_Bank_Class7.pdf",
                "file_content": "Contains 80 objective questions on Photosynthesis, Heterotrophic nutrition, Human digestive system, and Ruminants.",
            },
            {
                "category": StudyMaterial.Category.EXTRAS,
                "title": "Acids, Bases & Salts Interactive Concept Map",
                "chapter_or_unit": "Chapter 5",
                "description": "Visual infographic explaining natural indicators, neutralization, and pH scales.",
                "file_name": "Acids_Bases_Salts_Concept_Map.pdf",
                "file_content": "Concept Map:\n- Natural Indicators: Litmus, Turmeric, China Rose petal\n- Neutralization Reaction: Acid + Base -> Salt + Water + Heat\n- Real Life Neutralization: Indigestion, Ant bite, Factory waste treatment",
            },
        ],
    },
    {
        "class_name": "VII",
        "name": "English",
        "code": "ENG-07",
        "icon": "book",
        "description": "Prose, poetry, grammar, comprehension, vocabulary, and creative writing.",
        "materials": [
            {
                "category": StudyMaterial.Category.SYLLABUS,
                "title": "English Literature & Grammar Course Outline",
                "chapter_or_unit": "Course Outline",
                "description": "Term-wise reading lists, grammar topics, and writing skills roadmap.",
                "file_name": "Class_7_English_Course_Outline.pdf",
                "file_content": "Prescribed texts: Honeycomb & An Alien Hand.\nGrammar: Tenses, Modals, Voice, Subject-Verb Agreement, Direct/Indirect Speech.\nWriting: Formal letters, Notice writing, Diary entry, Descriptive paragraph.",
            },
            {
                "category": StudyMaterial.Category.TEXTBOOKS_REFERENCES,
                "title": "Honeycomb Literature Reader Reference Notes",
                "chapter_or_unit": "Literature Reader",
                "description": "Chapter themes, poetic devices, character analyses, and comprehension questions.",
                "external_link": "https://ncert.nic.in/textbook.php?gehc1=0-10",
            },
            {
                "category": StudyMaterial.Category.QUESTION_BANKS,
                "title": "Tenses, Active-Passive Voice & Reported Speech Workbook",
                "chapter_or_unit": "Grammar Section",
                "description": "150+ sentence transformation drills with comprehensive solution key.",
                "file_name": "Class_7_English_Grammar_Workbook.pdf",
                "file_content": "Comprehensive exercises for Present, Past, and Future Tenses with error-spotting exercises and answers.",
            },
            {
                "category": StudyMaterial.Category.EXTRAS,
                "title": "Formal Letter & Notice Writing Format Guide",
                "chapter_or_unit": "Writing Skills",
                "description": "Template layouts, sample scoring essays, and vocabulary enhancer tips.",
                "file_name": "Formal_Letter_Notice_Formats_Class7.pdf",
                "file_content": "Standard CBSE format for: 1. Notice Writing, 2. Formal Letter to Principal, 3. Letter to Editor, 4. Article Writing.",
            },
        ],
    },
    {
        "class_name": "VII",
        "name": "Social Science",
        "code": "SST-07",
        "icon": "globe",
        "description": "History of the Medieval world, environment and geography, and democratic institutions.",
        "materials": [
            {
                "category": StudyMaterial.Category.SYLLABUS,
                "title": "Social Science (History, Civics, Geography) Syllabus",
                "chapter_or_unit": "Syllabus",
                "description": "Complete breakdown of chapters across History, Civics, and Geography.",
                "file_name": "Class_7_Social_Science_Syllabus.pdf",
                "file_content": "History: Delhi Sultans, Mughal Empire, Tribes & Nomads.\nGeography: Environment, Inside Our Earth, Air, Water.\nCivics: On Equality, Role of Government in Health, Gender Understanding.",
            },
            {
                "category": StudyMaterial.Category.QUESTION_BANKS,
                "title": "Our Pasts II - Medieval History Question Bank",
                "chapter_or_unit": "History Chapters 1-6",
                "description": "Chronological timeline questions and source-based study questions.",
                "file_name": "Medieval_History_Question_Bank.pdf",
                "file_content": "100 Short and Long Answer questions with timeline maps and key historical definitions.",
            },
            {
                "category": StudyMaterial.Category.EXTRAS,
                "title": "World & India Map Work Practice Booklet",
                "chapter_or_unit": "Geography",
                "description": "Outline maps with river systems, plateaus, and major climatic zones.",
                "file_name": "Map_Work_Practice_Booklet_Class7.pdf",
                "file_content": "Practice outline maps with marking keys for mountain ranges, river basins, and tropical forests.",
            },
        ],
    },
    {
        "class_name": "VII",
        "name": "Computer Science",
        "code": "CS-07",
        "icon": "code",
        "description": "Computer networks, algorithms, HTML basics, and introduction to Python.",
        "materials": [
            {
                "category": StudyMaterial.Category.SYLLABUS,
                "title": "Computer Studies Curriculum & Lab Schedule",
                "chapter_or_unit": "Syllabus",
                "description": "Theory and computer lab practical session sequence.",
                "file_name": "Class_7_Computer_Studies_Syllabus.pdf",
                "file_content": "Module 1: Computer Hardware & Networks.\nModule 2: HTML5 Web Page Design.\nModule 3: Algorithm & Flowcharts.\nModule 4: Python Programming Basics.",
            },
            {
                "category": StudyMaterial.Category.QUESTION_BANKS,
                "title": "Python Programming Fundamentals Practice Exercises",
                "chapter_or_unit": "Python Basics",
                "description": "Syntax drills, loop exercises, and debugging tasks for beginners.",
                "file_name": "Python_Practice_Exercises_Class7.pdf",
                "file_content": "25 Beginner Python programming problems: variables, input/output, conditional if-else, for and while loops.",
            },
            {
                "category": StudyMaterial.Category.EXTRAS,
                "title": "HTML5 Web Structure Reference Guide",
                "chapter_or_unit": "Web Design",
                "description": "Reference card for basic HTML tags, lists, tables, and hyperlinks.",
                "file_name": "HTML5_Tag_Reference_Guide.pdf",
                "file_content": "Quick Tag Reference:\n<html>, <head>, <title>, <body>\n<h1> to <h6>: Headings\n<p>: Paragraph\n<a href='...'>: Link\n<img src='...'>: Image\n<ul>, <ol>, <li>: Lists\n<table>, <tr>, <th>, <td>: Tables",
            },
            {
                "category": StudyMaterial.Category.EXTRAS,
                "title": "Python.org Official Interactive Documentation",
                "chapter_or_unit": "Python Resource",
                "description": "Official Python beginner tutorial and interactive shell.",
                "external_link": "https://docs.python.org/3/tutorial/index.html",
            },
        ],
    },

    # -----------------------------------------------------------------------
    # CLASS IX (Demonstrating Lab Sessions for High School)
    # -----------------------------------------------------------------------
    {
        "class_name": "IX",
        "name": "Science",
        "code": "SCI-09",
        "icon": "science",
        "description": "Matter, cell structure, tissues, laws of motion, gravitation, and sound.",
        "materials": [
            {
                "category": StudyMaterial.Category.SYLLABUS,
                "title": "Class IX Science Theory & Practical Syllabus",
                "chapter_or_unit": "Syllabus",
                "description": "Complete curriculum with marks weightage for theory (80) and practicals (20).",
                "file_name": "Class_9_Science_Syllabus.pdf",
                "file_content": "Theory (80 Marks) + Practical / Internal Assessment (20 Marks).\nPhysics: Motion, Force, Gravitation, Work & Energy, Sound.\nChemistry: Matter in surroundings, Atoms & Molecules, Structure of Atom.\nBiology: Fundamental Unit of Life, Tissues, Food Resources.",
            },
            {
                "category": StudyMaterial.Category.TEXTBOOKS_REFERENCES,
                "title": "NCERT Science Class IX Reference Book",
                "chapter_or_unit": "Textbook",
                "description": "Detailed physics, chemistry, and biology textbook modules.",
                "external_link": "https://ncert.nic.in/textbook.php?iesc1=0-15",
            },
            {
                "category": StudyMaterial.Category.QUESTION_BANKS,
                "title": "Force, Laws of Motion & Gravitation Numerical Problem Set",
                "chapter_or_unit": "Physics Units 1 & 2",
                "description": "Comprehensive numerical worksheet with detailed derivations.",
                "file_name": "Class_9_Physics_Numericals_Workbook.pdf",
                "file_content": "75 Derivations and Numerical problems on Newton's 1st, 2nd, and 3rd laws, momentum conservation, and universal gravitation.",
            },
            # LAB SESSIONS (Only for Class IX & X)
            {
                "category": StudyMaterial.Category.LAB_SESSIONS,
                "title": "Lab Practical 1: Stained Temporary Mount of Onion Peel & Cheek Cells",
                "chapter_or_unit": "Biology Lab Experiment 1",
                "description": "Apparatus requirements, staining procedure, microscope adjustments, and labeled diagrams.",
                "file_name": "Lab_Manual_Biology_Exp1_Onion_Peel.pdf",
                "file_content": "Aim: To prepare a stained temporary mount of onion peel and human cheek cells.\nApparatus: Onion bulb, glass slides, cover slips, Safranin stain, Glycerine, Compound Microscope.\nProcedure, Observations, and Precautions detailed.",
            },
            {
                "category": StudyMaterial.Category.LAB_SESSIONS,
                "title": "Lab Practical 2: Determination of Melting Point of Ice & Boiling Point of Water",
                "chapter_or_unit": "Chemistry Lab Experiment 2",
                "description": "Step-by-step observation table, precautions, and graph analysis instructions.",
                "file_name": "Lab_Manual_Chemistry_Exp2_Boiling_Point.pdf",
                "file_content": "Aim: To determine the melting point of ice and boiling point of water.\nApparatus: Beaker, thermometer (-10 to 110 C), tripod stand, wire gauze, Bunsen burner.\nObservation table and error analysis included.",
            },
            {
                "category": StudyMaterial.Category.LAB_SESSIONS,
                "title": "Lab Practical 3: Verification of the Laws of Reflection of Sound",
                "chapter_or_unit": "Physics Lab Experiment 3",
                "description": "Apparatus setup, observation guidelines, and viva-voce question bank.",
                "file_name": "Lab_Manual_Physics_Exp3_Sound_Reflection.pdf",
                "file_content": "Aim: To verify the laws of reflection of sound using two identical hollow tubes and a reflecting board.\nIncludes complete viva-voce question bank with answers.",
            },
        ],
    },

    # -----------------------------------------------------------------------
    # CLASS X (Demonstrating Lab Sessions for High School)
    # -----------------------------------------------------------------------
    {
        "class_name": "X",
        "name": "Science",
        "code": "SCI-10",
        "icon": "science",
        "description": "Chemical reactions, electricity, magnetic effects, reproduction, and genetics.",
        "materials": [
            {
                "category": StudyMaterial.Category.SYLLABUS,
                "title": "Class X Board Exam Science Syllabus & Blueprint",
                "chapter_or_unit": "Board Blueprint",
                "description": "Official board blueprint, internal assessment criteria, and practical breakdown.",
                "file_name": "Class_10_Science_Board_Blueprint_2026.pdf",
                "file_content": "Official CBSE Class 10 Science Blueprint & Marks Distribution across Chemical Substances, World of Living, Natural Phenomena, and Effects of Current.",
            },
            {
                "category": StudyMaterial.Category.PREVIOUS_YEAR_QUESTIONS,
                "title": "Last 5 Years Solved Board Examination Papers (2021-2025)",
                "chapter_or_unit": "Board PYQs",
                "description": "Chapter-wise sorted previous year board questions with official marking schemes.",
                "file_name": "Class_10_Science_Solved_Board_Papers.pdf",
                "file_content": "Complete solved papers from CBSE Board Examinations 2021 to 2025 with official step marking schemes.",
            },
            # LAB SESSIONS (Only for Class IX & X)
            {
                "category": StudyMaterial.Category.LAB_SESSIONS,
                "title": "Lab Practical 1: Studying the Properties of Acids and Bases (HCl and NaOH)",
                "chapter_or_unit": "Chemistry Lab Experiment 1",
                "description": "Reaction with litmus paper, zinc metal, and solid sodium carbonate with chemical equations.",
                "file_name": "Lab_Manual_Class10_Acids_Bases_Exp1.pdf",
                "file_content": "Aim: To study properties of HCl and NaOH.\nReactions:\n1. 2HCl + Zn -> ZnCl2 + H2 (g)\n2. 2HCl + Na2CO3 -> 2NaCl + H2O + CO2 (g)\n3. 2NaOH + Zn -> Na2ZnO2 + H2 (g)",
            },
            {
                "category": StudyMaterial.Category.LAB_SESSIONS,
                "title": "Lab Practical 2: Verification of Ohm's Law and Resistance Calculation",
                "chapter_or_unit": "Physics Lab Experiment 1",
                "description": "Circuit diagram, voltmeter-ammeter reading recording table, and V-I characteristic graph.",
                "file_name": "Lab_Manual_Class10_Ohms_Law_Exp2.pdf",
                "file_content": "Aim: To determine resistance per cm of a given wire by plotting a graph of potential difference versus current.\nIncludes Circuit schematic, observation table, and V-I slope calculation.",
            },
        ],
    },
]


class Command(BaseCommand):
    help = "Seeds database with subjects and study materials containing real downloadable files and external links."

    def handle(self, *args, **options):
        self.stdout.write("Seeding study materials with real files and external links...")

        subjects_created = 0
        materials_created = 0

        for s_data in SAMPLE_DATA:
            subject, s_created = Subject.objects.get_or_create(
                name=s_data["name"],
                class_name=s_data["class_name"],
                academic_year="2026-2027",
                defaults={
                    "code": s_data.get("code"),
                    "icon": s_data.get("icon", "book"),
                    "description": s_data.get("description", ""),
                    "is_active": True,
                },
            )
            if s_created:
                subjects_created += 1

            for m_data in s_data.get("materials", []):
                mat, m_created = StudyMaterial.objects.get_or_create(
                    subject=subject,
                    title=m_data["title"],
                    category=m_data["category"],
                    academic_year="2026-2027",
                    defaults={
                        "description": m_data.get("description", ""),
                        "chapter_or_unit": m_data.get("chapter_or_unit", ""),
                        "external_link": m_data.get("external_link"),
                        "is_published": True,
                    },
                )

                # Attach real file if file_name is specified and file_attachment is empty
                if "file_name" in m_data and not mat.file_attachment:
                    sample_file = get_or_create_sample_file(
                        m_data["file_name"],
                        m_data["title"],
                        m_data.get("file_content", m_data["description"]),
                    )
                    mat.file_attachment.save(m_data["file_name"], sample_file, save=True)

                if m_created:
                    materials_created += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Successfully seeded: {subjects_created} subjects, {materials_created} study materials with real attachments."
            )
        )
