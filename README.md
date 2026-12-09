# E-Campus — School Student Portal

A full-stack **School Management & Student Portal** built for **Crescent Castle Public School** using **Django REST Framework**, **PostgreSQL**, and **React (Vite + Tailwind CSS)**.

This portal gives students secure access to their academic profile, daily attendance, class timetable, examination results, targeted announcements, downloadable study materials, and real-time in-app notifications.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Implemented Modules & Features](#implemented-modules--features)
- [Project Structure](#project-structure)
- [Quick Start Guide (Local Setup)](#quick-start-guide-local-setup)
- [Demo Accounts & Seed Commands](#demo-accounts--seed-commands)
- [API Endpoints Reference](#api-endpoints-reference)
- [Frontend Routes](#frontend-routes)
- [Key Design & Security Conventions](#key-design--security-conventions)
- [School Branding Customization](#school-branding-customization)

---

## Architecture Overview

```mermaid
flowchart LR
    User["Student Browser"] --> React["React 18 + Vite\n(Port 5173)"]
    React -->|"Axios + JWT Bearer\n(/api & /media proxy)"| DRF["Django 4.2 + DRF\n(Port 8000)"]
    DRF --> Auth["SimpleJWT + Custom\nAdmissionNumberBackend"]
    DRF --> Apps["Modular Django Apps\n(accounts, results, announcements,\nmaterials, notifications)"]
    Apps -->|"post_save Signals"| Notif["Auto-Generated\nNotifications"]
    Apps --> DB[("PostgreSQL\n(ecampus_db)")]
    Apps --> Media["Local Media Storage\n(backend/media/)"]
```

### How Requests Flow
1. **Authentication**: Students log in using their **Admission Number** and password (not email/username). Django issues a short-lived JWT **Access Token (60 min)** and a rotating **Refresh Token (7 days)**.
2. **Axios Interceptors (`frontend/src/services/api.js`)**: Automatically attaches the `Authorization: Bearer <access>` header to every request. If a `401 Unauthorized` occurs, it silently refreshes the token via `/api/auth/refresh/`, queues any concurrent requests, and retries them.
3. **Strict Identity Isolation**: Every student endpoint resolves the user exclusively from the JWT token (`request.user` → `StudentProfile`), never from client-supplied IDs or query parameters.
4. **Automatic Notifications (`backend/apps/notifications/signals.py`)**: Publishing a `StudyMaterial`, `Announcement`, or `Result` triggers a `post_save` Django signal that creates deduplicated in-app `Notification` records for the eligible students.

---

## Tech Stack

### Backend (`backend/`)
| Technology | Version | Purpose |
| :--- | :--- | :--- |
| **Python / Django** | `4.2.16` | Core web framework & ORM |
| **Django REST Framework** | `3.15.2` | RESTful API views, serializers, pagination |
| **djangorestframework-simplejwt** | `5.3.1` | JWT authentication, token rotation & blacklisting |
| **PostgreSQL (`psycopg2-binary`)** | `2.9.10` | Primary relational database |
| **django-cors-headers** | `4.4.0` | Cross-Origin Resource Sharing for Vite dev server |
| **python-decouple** | `3.8` | Environment variable management via `.env` |
| **Pillow** | `10.4.0` | Image handling (`profile_photo`) |

### Frontend (`frontend/`)
| Technology | Version | Purpose |
| :--- | :--- | :--- |
| **React** | `18.3.1` | UI component library |
| **Vite** | `5.4.2` | Dev server (port `5173`) & production bundler |
| **React Router DOM** | `6.26.2` | Client-side routing & protected/public route guards |
| **Axios** | `1.7.7` | HTTP client with JWT refresh queue interceptor |
| **Tailwind CSS** | `3.4.11` | Utility-first styling |

---

## Implemented Modules & Features

| Module | Backend App | Frontend Page | Key Highlights |
| :--- | :--- | :--- | :--- |
| **1. Auth & Shell** | `apps.accounts` | `LoginPage.jsx`, `AppLayout.jsx`, `Sidebar.jsx`, `TopNav.jsx` | Login by `admission_number`, JWT rotation/blacklist logout, change password, collapsible responsive sidebar |
| **2. Student Profile** | `apps.accounts` | `StudentProfilePage.jsx` | Academic details, communication/address info, previous school info, and `StudentFamilyDetails` (parents/guardian/emergency contact) |
| **3. Attendance** | `apps.accounts` | `AttendancePage.jsx` | Day-based attendance (`PRESENT`, `ABSENT`, `LEAVE`, `HOLIDAY`), attendance percentage, monthly breakdown, and daily log |
| **4. Timetable** | `apps.accounts` | `TimetablePage.jsx` | Automatically matched to the student's `class_name`, `section`, and `academic_year`; shows today's periods + Monday–Saturday grid |
| **5. Results** | `apps.results` | `ResultsPage.jsx` | Exam-wise results (`UNIT_TEST`, `QUARTERLY`, `HALF_YEARLY`, `ANNUAL`), auto-computed grades (`A+` to `F`), and theory/practical splits for Classes IX–XII |
| **6. Announcements** | `apps.announcements` | `AnnouncementsPage.jsx` | Targeting (`SCHOOL_WIDE`, `CLASS`, `SECTION`), optional event schedule/venue, PDF/file attachments, search, pagination, and auto-expiry (`published_at + 10d` or `event_date + 5d`) |
| **7. Study Materials** | `apps.materials` | `StudyMaterialsPage.jsx` | Dynamic class-scoped `Subject` cards, 7 material categories (Syllabus, Textbooks, PYQs, Question Banks, Extras, Activities, plus Lab Sessions for Classes IX–X), file downloads & external links |
| **8. Notifications** | `apps.notifications` | `NotificationsPage.jsx`, `NotificationContext.jsx` | Signal-driven alerts on new materials/announcements/results, unread count badge in sidebar, type/unread filtering, mark-read & mark-all-read |
| **9. Dashboard API** | `apps.accounts` | *(API ready at `/api/dashboard/`)* | Unified endpoint returning student header, attendance summary, today's schedule, latest result, and recent announcements/materials/notifications *(Note: frontend currently routes `/student/dashboard` → `/student/profile`)* |

> **Future Modules**: `CustomUser.Role` already supports `STUDENT`, `TEACHER`, and `ADMIN`. The root `Teacher/` folder is currently an empty placeholder for the upcoming Teacher Portal.

---

## Project Structure

```text
E-campus/
├── .gitignore
├── README.md
├── Teacher/                             # Placeholder directory for future Teacher Portal
├── backend/
│   ├── .env.example                     # Sample environment config for Django & PostgreSQL
│   ├── manage.py
│   ├── requirements.txt
│   ├── config/
│   │   ├── settings.py                  # Core Django, DRF, SimpleJWT, PostgreSQL, CORS config
│   │   ├── urls.py                      # Root API URL routing
│   │   ├── asgi.py / wsgi.py
│   └── apps/
│       ├── accounts/                    # CustomUser, StudentProfile, FamilyDetails, Attendance, Timetable, Dashboard
│       │   ├── backends.py              # AdmissionNumberBackend
│       │   ├── permissions.py           # IsStudent permission class
│       │   ├── utils.py                 # Custom DRF exception handler
│       │   └── management/commands/
│       │       ├── create_test_student.py
│       │       ├── create_test_announcements.py
│       │       └── seed_demo_timetable_attendance.py
│       ├── announcements/               # Announcement model, targeting & expiry logic
│       ├── materials/                   # Subject & StudyMaterial models + seed_study_materials command
│       ├── notifications/               # Notification model, views & post_save signals
│       └── results/                     # Result & ResultSubject models + grade calculations
└── frontend/
    ├── env.example                      # Sample Vite environment config
    ├── package.json
    ├── vite.config.js                   # Proxies /api and /media to http://localhost:8000
    ├── tailwind.config.js
    └── src/
        ├── App.jsx                      # Route tree (public, protected, catch-all)
        ├── main.jsx
        ├── assets/branding/             # School logos & campus photos
        ├── config/schoolBranding.js     # Centralized school name, logo & rotating images
        ├── context/
        │   ├── AuthContext.jsx          # Auth state, login, logout, session restore
        │   └── NotificationContext.jsx  # Unread count & notification state
        ├── hooks/useAuth.js
        ├── layouts/
        │   ├── AppLayout.jsx            # Authenticated shell (Sidebar + TopNav + Outlet)
        │   └── AuthLayout.jsx           # Split-screen login layout
        ├── pages/                       # Profile, Attendance, Timetable, Results, Announcements, Materials, Notifications, Login
        ├── routes/
        │   ├── ProtectedRoute.jsx
        │   └── PublicRoute.jsx
        ├── services/api.js              # Single Axios instance + all API service modules
        └── utils/
            ├── authHelpers.js
            └── tokenStorage.js          # localStorage JWT helpers
```

---

## Quick Start Guide (Local Setup)

### Prerequisites
- **Python** 3.10+
- **Node.js** 18+ and **npm**
- **PostgreSQL** (running locally or accessible via network)

---

### 1. Database Setup (PostgreSQL)

Create a PostgreSQL database matching your `.env` settings (default name: `ecampus_db`):

```sql
CREATE DATABASE ecampus_db;
```

---

### 2. Backend Setup (Django)

```bash
# Navigate to backend
cd backend

# Create and activate a virtual environment
python -m venv venv

# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# macOS / Linux:
# source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Create your environment file from the example
# Windows PowerShell: Copy-Item .env.example .env
# macOS / Linux:      cp .env.example .env
```

Edit `backend/.env` with your local PostgreSQL password and Django `SECRET_KEY`:

```env
SECRET_KEY=your-secret-key-here
DEBUG=True

DB_NAME=ecampus_db
DB_USER=postgres
DB_PASSWORD=your-db-password
DB_HOST=localhost
DB_PORT=5432

CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Run migrations, seed sample data, and start the server:

```bash
# Apply database migrations
python manage.py migrate

# (Optional) Create a Django admin superuser
python manage.py createsuperuser

# Seed demo student, attendance, results, announcements & materials (see section below)
python manage.py create_test_student
python manage.py seed_demo_timetable_attendance
python manage.py seed_study_materials

# Start Django development server (http://localhost:8000)
python manage.py runserver
```

---

### 3. Frontend Setup (React + Vite)

Open a **new terminal** in the project root:

```bash
# Navigate to frontend
cd frontend

# Install Node dependencies
npm install

# Create .env from env.example
# Windows PowerShell: Copy-Item env.example .env
# macOS / Linux:      cp env.example .env

# Start Vite development server (http://localhost:5173)
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in your browser. Vite automatically proxies `/api` and `/media` requests to `http://localhost:8000` (configured in `frontend/vite.config.js`).

> **Production Build:** Run `npm run build` inside `frontend/` to generate optimized static assets in `frontend/dist/`.

---

## Demo Accounts & Seed Commands

All management commands below are **idempotent** (safe to run multiple times without creating duplicate records):

| Command | What It Creates |
| :--- | :--- |
| `python manage.py create_test_student` | Creates primary demo student **`STU2024001`** (`Alex Johnson`, Class `VII-A`), family details, June–Aug 2026 attendance, Unit Test & Half-Yearly results, Class XI-A timetable, and sample announcements with generated PDFs. |
| `python manage.py seed_demo_timetable_attendance` | Seeds a 25-slot weekly timetable (Mon–Fri, 5 periods/day) specifically for **Class VII-A** (`2026-2027`) and extends July–Aug 2026 attendance records for `STU2024001`. |
| `python manage.py seed_study_materials` | Populates `Subject` and `StudyMaterial` records across Classes **I, V, VII, IX, and X** with downloadable sample PDFs and external links (including **Lab Sessions** for Classes IX & X). |
| `python manage.py create_test_announcements` | Creates 4 additional test students (`STU_VIA`, `STU_VIIA`, `STU_VIIB`, `STU_VIIIA`) and 5 announcements, then runs live ORM checks to verify `SCHOOL_WIDE`, `CLASS`, and `SECTION` targeting rules. |

### Demo Login Credentials

| Admission Number | Password | Student Name | Class / Section | Source Command |
| :--- | :--- | :--- | :--- | :--- |
| **`STU2024001`** | `Test@1234` | Alex Johnson | Class VII - A | `create_test_student` |
| `STU_VIA` | `Test@1234` | Riya Sharma | Class VI - A | `create_test_announcements` |
| `STU_VIIA` | `Test@1234` | Arjun Mehta | Class VII - A | `create_test_announcements` |
| `STU_VIIB` | `Test@1234` | Priya Nair | Class VII - B | `create_test_announcements` |
| `STU_VIIIA` | `Test@1234` | Karan Patel | Class VIII - A | `create_test_announcements` |

---

## API Endpoints Reference

All endpoints are prefixed with `/api/` and require `Authorization: Bearer <access_token>` unless marked **Public**. Student endpoints also enforce the `IsStudent` permission.

### Authentication (`/api/auth/`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login/` | Public | Login with `admission_number` & `password`; returns `access`, `refresh`, `user` |
| `POST` | `/api/auth/refresh/` | Public | Exchange a valid `refresh` token for a new `access` token (rotates refresh token) |
| `GET` | `/api/auth/me/` | Authenticated | Get basic authenticated user info |
| `POST` | `/api/auth/logout/` | Authenticated | Blacklist the provided `refresh` token |
| `POST` | `/api/auth/change-password/` | Authenticated | Update password (`current_password`, `new_password`, `confirm_new_password`) |

### Student Academic Modules
| Method | Endpoint | Query Params | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/` | — | Unified student dashboard payload (profile, attendance, today's schedule, latest result, recent announcements/materials/notifications) |
| `GET` | `/api/students/me/` | — | Full `StudentProfile` + `StudentFamilyDetails` |
| `GET` | `/api/attendance/me/` | — | Attendance summary counters, percentage, date range, monthly breakdown, and daily records |
| `GET` | `/api/timetable/me/` | — | Today's periods and Monday–Saturday `weekly_timetable` for the student's class & section |
| `GET` | `/api/results/me/` *(or `/api/results/`)* | `?exam_type=` | Published results grouped by exam type (`UNIT_TEST`, `QUARTERLY`, `HALF_YEARLY`, `ANNUAL`) |
| `GET` | `/api/results/<id>/` | — | Detailed view of a single published result belonging to the student |
| `GET` | `/api/announcements/` | `?search=`, `?page=`, `?page_size=` | Published, non-expired announcements targeted to the student (`SCHOOL_WIDE`, `CLASS`, `SECTION`) |
| `GET` | `/api/materials/subjects/` | — | Active subjects for the student's enrolled class with visible material counts |
| `GET` | `/api/materials/subjects/<id>/` | `?category=`, `?search=` | Materials for a subject (enforces class isolation, section targeting, and IX–X lab visibility) |
| `GET` | `/api/notifications/` | `?page=`, `?page_size=`, `?unread=true`, `?type=` | Paginated active, non-expired notifications for the student + `unread_count` |
| `GET` | `/api/notifications/unread-count/` | — | Unread notification count |
| `POST`/`PATCH` | `/api/notifications/<id>/read/` | — | Mark a single notification as read |
| `POST`/`PATCH` | `/api/notifications/mark-all-read/` | — | Mark all unread notifications for the student as read |

### Django Admin
- Available at `http://localhost:8000/admin/` for managing users, profiles, attendance, timetables, results, announcements, study materials, and notifications.

---

## Frontend Routes

Defined in `frontend/src/App.jsx`:

| Path | Access | Component / Behavior |
| :--- | :--- | :--- |
| `/` | Any | Redirects to `/login` |
| `/login` | `PublicRoute` | `LoginPage` (redirects authenticated users to `/student/profile`) |
| `/student`, `/student/dashboard` | `ProtectedRoute` | Redirects to `/student/profile` |
| `/student/profile` | `ProtectedRoute` | `StudentProfilePage` |
| `/student/attendance` | `ProtectedRoute` | `AttendancePage` |
| `/student/timetable` | `ProtectedRoute` | `TimetablePage` |
| `/student/results` | `ProtectedRoute` | `ResultsPage` |
| `/student/announcements` | `ProtectedRoute` | `AnnouncementsPage` |
| `/student/materials` | `ProtectedRoute` | `StudyMaterialsPage` |
| `/student/notifications` | `ProtectedRoute` | `NotificationsPage` |
| `*` | Any | Redirects to `/login` |

---

## Key Design & Security Conventions

- **Custom User Model (`accounts.CustomUser`)**: Uses `admission_number` as `USERNAME_FIELD` instead of email or username.
- **No Client-Controlled Visibility**: Students cannot pass `student_id`, `class_name`, or `section` in query parameters to view another student's data—every query filters on `request.user.student_profile`.
- **Soft Expiry Instead of Deletion**: Announcements are hidden once expired (`event_date + 5 days` or `published_at + 10 days`), while remaining stored in PostgreSQL for future Staff/Admin audit history.
- **Class-Appropriate Logic**:
  - **Results**: Practical mark columns are only shown for high school classes (`IX`–`XII` / `9`–`12`).
  - **Study Materials**: The `LAB_SESSIONS` category is only exposed to Classes `IX` and `X` (`9` and `10`).
- **Centralized HTTP Client**: Always import `api` (or the named helpers like `authApi`, `studentApi`, etc.) from `frontend/src/services/api.js` rather than importing `axios` directly.

---

## School Branding Customization

All school branding assets are centralized in `frontend/src/config/schoolBranding.js` and `frontend/src/assets/branding/`:
- Update `schoolName`, `logo`, `loginWatermark`, `images`, or `imageRotationInterval` (default `25000` ms) in `schoolBranding.js` to rebrand the login screen, sidebar header, and campus photo rotator across the entire frontend.
