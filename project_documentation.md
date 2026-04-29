# 📘 EduManage Pro — Project Documentation
### Full-Stack School Management System (MERN Stack) — v2.0

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Folder Structure](#3-folder-structure)
4. [Database Schema Design](#4-database-schema-design)
5. [Backend API Reference](#5-backend-api-reference)
6. [Frontend Architecture](#6-frontend-architecture)
7. [Authentication & Authorization](#7-authentication--authorization)
8. [Auto ID Generation System](#8-auto-id-generation-system)
9. [Setup & Installation Guide](#9-setup--installation-guide)
10. [Sample Data & Test Credentials](#10-sample-data--test-credentials)
11. [Key Features by Role](#11-key-features-by-role)
12. [Architecture Decisions](#12-architecture-decisions)
13. [Known Gotchas & Fixes](#13-known-gotchas--fixes)
14. [Environment Variables](#14-environment-variables)

---

## 1. Project Overview

**EduManage Pro** is a complete, production-ready School Management System built using the MERN stack. It supports three distinct user roles — **Admin**, **Teacher**, and **Student** — each with a dedicated, role-specific dashboard and feature set.

### Goals
- Digitize attendance tracking and marks management
- Provide real-time dashboards with data visualization
- Enable teacher-to-student messaging and announcements
- Secure all operations through JWT-based role authorization
- Enforce data integrity through auto-generated unique identifiers

### Scope

| Module | Description |
|--------|-------------|
| Authentication | Secure login, JWT token management, role-based access |
| User Management | Admin CRUD for Students and Teachers |
| Auto ID Generation | Roll numbers and teacher IDs are auto-assigned — never manual |
| Class Management | Admin creates/edits classes, assigns teachers |
| Subject Management | Admin creates subjects, links to class and teacher |
| Attendance | Teacher marks daily per-student attendance per class; student views records |
| Marks | Teacher enters exam marks; auto-grade calculation; student/admin views |
| Messaging | Teacher broadcasts announcements; student receives messages |
| Dashboards | Role-specific dashboards with Recharts visualizations |

---

## 2. Technology Stack

### Backend

| Package | Version | Purpose |
|---------|---------|---------|
| Node.js | 18+ | JavaScript runtime |
| Express.js | 4.x | HTTP server & routing |
| Mongoose | 8.x | MongoDB ODM |
| jsonwebtoken | 9.x | JWT creation & verification |
| bcryptjs | 2.x | Password hashing |
| cors | 2.x | Cross-Origin Resource Sharing |
| express-async-handler | 1.x | Async error propagation |
| dotenv | 16.x | Environment variable loader |
| nodemon (dev) | 3.x | Auto-restart on file changes |

### Frontend

| Package | Version | Purpose |
|---------|---------|---------|
| React | 18 | UI library |
| Vite | 6.x | Build tool & dev server |
| React Router DOM | 6.x | Client-side routing |
| Material UI (MUI) | 5.x | Component library & theming |
| @mui/icons-material | 5.x | Icon set |
| Recharts | 2.x | Data visualization charts |
| Axios | 1.x | HTTP client |
| React Hook Form | 7.x | Form state & validation |

---

## 3. Folder Structure

```
School Management System/
│
├── README.md
├── project_documentation.md
├── detailed_explanation.md
│
├── backend/
│   ├── .env                         # Environment variables
│   ├── package.json
│   ├── server.js                    # Express app entry point
│   ├── seed.js                      # Database seeder (112 attendance + 29 marks)
│   │
│   ├── config/
│   │   └── db.js                    # MongoDB connection
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js        # protect() + authorize() guards
│   │   └── errorMiddleware.js       # Global error + 404 handler
│   │
│   ├── models/
│   │   ├── User.js                  # Admin/Teacher/Student schema (sparse unique indexes)
│   │   ├── Class.js                 # School class schema
│   │   ├── Subject.js               # Subject schema
│   │   ├── Attendance.js            # Attendance record schema
│   │   ├── Mark.js                  # Marks/grades schema
│   │   └── Message.js               # Messaging schema
│   │
│   ├── controllers/
│   │   ├── authController.js        # login, getMe, updatePassword
│   │   ├── adminController.js       # CRUD + auto ID generation + marks view
│   │   ├── teacherController.js     # Classes, students, attendance, marks, messages
│   │   └── studentController.js     # View attendance, marks, messages
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── adminRoutes.js           # Includes /marks read-only endpoint
│   │   ├── teacherRoutes.js         # Includes /classes and /students?classId=
│   │   └── studentRoutes.js
│   │
│   └── utils/
│       └── generateToken.js         # JWT signing helper
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    │
    └── src/
        ├── main.jsx
        ├── App.jsx                  # Router + MUI theme + all routes
        ├── index.css
        │
        ├── api/
        │   └── axios.js             # Axios instance (auth interceptors)
        │
        ├── context/
        │   └── AuthContext.jsx      # Global auth state (login/logout)
        │
        ├── components/
        │   ├── Navbar.jsx
        │   ├── Sidebar.jsx          # Role-based nav (Admin now includes Marks)
        │   ├── DashboardLayout.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── StatCard.jsx
        │   └── ChartCard.jsx
        │
        └── pages/
            ├── Login.jsx
            │
            ├── admin/
            │   ├── AdminDashboard.jsx
            │   ├── ManageStudents.jsx    # Read-only roll number preview
            │   ├── ManageTeachers.jsx    # Read-only teacher ID display
            │   ├── ManageClasses.jsx
            │   ├── ManageSubjects.jsx
            │   └── AdminMarks.jsx        # NEW: Grade chart + filterable marks table
            │
            ├── teacher/
            │   ├── TeacherDashboard.jsx
            │   ├── MyStudents.jsx        # NEW: Students list with class filter
            │   ├── MarkAttendance.jsx    # Fixed: uses /teacher/classes, auto-loads students
            │   ├── UpdateMarks.jsx
            │   └── SendMessage.jsx
            │
            └── student/
                ├── StudentDashboard.jsx
                ├── ViewAttendance.jsx
                ├── ViewMarks.jsx
                └── ViewMessages.jsx
```

---

## 4. Database Schema Design

### 4.1 User Schema (`models/User.js`)

Covers all three roles in a single collection using a `role` field.

| Field | Type | Description |
|-------|------|-------------|
| `name` | String | Full name (required) |
| `email` | String | Unique login email (required) |
| `password` | String | Bcrypt hashed (select: false) |
| `role` | String | `admin` \| `teacher` \| `student` |
| `rollNumber` | String | **Auto-generated** for students (sparse unique index) |
| `teacherId` | String | **Auto-generated** for teachers (sparse unique index) |
| `class` | ObjectId → Class | Student's enrolled class |
| `subjects` | [ObjectId → Subject] | Teacher's assigned subjects |
| `phone` | String | Contact number |
| `gender` | String | `Male` \| `Female` \| `Other` |
| `isActive` | Boolean | Account status (default: true) |

> **Sparse Indexes**: Both `rollNumber` and `teacherId` use `{ unique: true, sparse: true }` — null values (admin/teacher for rollNumber, admin/student for teacherId) do not trigger uniqueness conflicts.

> **Pre-save hook**: Password is hashed with bcrypt (10 salt rounds) before every save.

---

### 4.2 Class Schema (`models/Class.js`)

| Field | Type | Description |
|-------|------|-------------|
| `name` | String | Class identifier (e.g., "10") |
| `section` | String | Section (e.g., "A") |
| `classTeacher` | ObjectId → User | Assigned class teacher |
| `students` | [ObjectId → User] | Enrolled students |
| `subjects` | [ObjectId → Subject] | Subjects taught in this class |

> **Unique index** on `{ name, section }` prevents duplicates.

---

### 4.3 Subject Schema (`models/Subject.js`)

| Field | Type | Description |
|-------|------|-------------|
| `name` | String | Subject name |
| `code` | String | Unique code (e.g., "MATH10") |
| `class` | ObjectId → Class | Class this subject belongs to |
| `teacher` | ObjectId → User | Teaching teacher |
| `description` | String | Optional description |

---

### 4.4 Attendance Schema (`models/Attendance.js`)

| Field | Type | Description |
|-------|------|-------------|
| `student` | ObjectId → User | The student |
| `subject` | ObjectId → Subject | Subject of the class |
| `class` | ObjectId → Class | Class |
| `markedBy` | ObjectId → User | Teacher who marked |
| `date` | Date | Date of attendance |
| `status` | String | `present` \| `absent` \| `late` |

> **Unique compound index** on `{ student, subject, date }` — re-marking updates, never duplicates.

---

### 4.5 Mark Schema (`models/Mark.js`)

| Field | Type | Description |
|-------|------|-------------|
| `student` | ObjectId → User | The student |
| `subject` | ObjectId → Subject | Subject |
| `markedBy` | ObjectId → User | Teacher who entered marks |
| `examType` | String | `quiz` \| `midterm` \| `final` \| `assignment` |
| `marksObtained` | Number | Score achieved |
| `totalMarks` | Number | Maximum possible score |
| `grade` | String | Auto-calculated |
| `remarks` | String | Optional teacher feedback |

**Grade Calculation:**

| Percentage | Grade |
|-----------|-------|
| ≥ 95% | A+ |
| ≥ 85% | A |
| ≥ 75% | B+ |
| ≥ 65% | B |
| ≥ 55% | C+ |
| ≥ 45% | C |
| ≥ 35% | D |
| < 35% | F |

---

### 4.6 Message Schema (`models/Message.js`)

| Field | Type | Description |
|-------|------|-------------|
| `from` | ObjectId → User | Sender (teacher) |
| `to` | [ObjectId → User] | Recipients (empty = broadcast) |
| `class` | ObjectId → Class | Optional class context |
| `subject` | String | Message subject line |
| `content` | String | Message body |
| `priority` | String | `low` \| `medium` \| `high` |
| `isRead` | [{ user, readAt }] | Per-user read receipts |

---

## 5. Backend API Reference

### Base URL: `http://localhost:5000/api`

---

### 5.1 Auth Routes (`/api/auth`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/login` | Public | Login → returns JWT |
| `GET` | `/auth/me` | Any | Current user profile |
| `PUT` | `/auth/password` | Any | Update own password |

---

### 5.2 Admin Routes (`/api/admin`) — Admin JWT required

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/admin/stats` | Dashboard: counts, charts data |
| `GET` | `/admin/students` | All students (class populated) |
| `POST` | `/admin/students` | Create student — **roll number auto-generated** |
| `PUT` | `/admin/students/:id` | Update (class change → new roll number) |
| `DELETE` | `/admin/students/:id` | Delete (removed from class roster) |
| `GET` | `/admin/teachers` | All teachers (subjects populated) |
| `POST` | `/admin/teachers` | Create teacher — **teacher ID auto-generated** |
| `PUT` | `/admin/teachers/:id` | Update teacher |
| `DELETE` | `/admin/teachers/:id` | Delete teacher |
| `GET` | `/admin/classes` | All classes (teacher, students, subjects) |
| `POST` | `/admin/classes` | Create class |
| `PUT/DELETE` | `/admin/classes/:id` | Update / delete class |
| `GET` | `/admin/subjects` | All subjects |
| `POST` | `/admin/subjects` | Create subject (auto-links class & teacher) |
| `PUT/DELETE` | `/admin/subjects/:id` | Update / delete subject |
| `GET` | `/admin/marks` | **NEW** — All marks, filterable by `?studentId=&subjectId=&examType=` |

---

### 5.3 Teacher Routes (`/api/teacher`) — Teacher JWT required

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/teacher/dashboard` | Stats: subjects, students, attendance count |
| `GET` | `/teacher/classes` | **NEW** — Classes where this teacher teaches (with students & subjects) |
| `GET` | `/teacher/students` | Students across teacher's classes |
| `GET` | `/teacher/students?classId=<id>` | **NEW** — Students filtered to a specific class |
| `GET` | `/teacher/attendance` | Attendance marked by this teacher |
| `POST` | `/teacher/attendance` | Mark bulk attendance (upsert per date) |
| `GET` | `/teacher/marks` | Marks entered by this teacher |
| `POST` | `/teacher/marks` | Add or update student marks |
| `GET` | `/teacher/messages` | Sent messages |
| `POST` | `/teacher/messages` | Send new message/announcement |

---

### 5.4 Student Routes (`/api/student`) — Student JWT required

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/student/dashboard` | Attendance stats, avg %, message count |
| `GET` | `/student/attendance` | All records + per-subject summary |
| `GET` | `/student/marks` | Marks grouped by subject |
| `GET` | `/student/messages` | Inbox (auto-marks as read) |

---

## 6. Frontend Architecture

### 6.1 Routes (`App.jsx`)

```
/login                  → Login
/admin                  → AdminDashboard        [admin only]
/admin/students         → ManageStudents        [admin only]
/admin/teachers         → ManageTeachers        [admin only]
/admin/classes          → ManageClasses         [admin only]
/admin/subjects         → ManageSubjects        [admin only]
/admin/marks            → AdminMarks (NEW)      [admin only]
/teacher                → TeacherDashboard      [teacher only]
/teacher/students       → MyStudents (NEW)      [teacher only]
/teacher/attendance     → MarkAttendance        [teacher only]
/teacher/marks          → UpdateMarks           [teacher only]
/teacher/messages       → SendMessage           [teacher only]
/student                → StudentDashboard      [student only]
/student/attendance     → ViewAttendance        [student only]
/student/marks          → ViewMarks             [student only]
/student/messages       → ViewMessages          [student only]
```

---

### 6.2 Sidebar Navigation

**Admin sidebar:** Dashboard · Students · Teachers · Classes · Subjects · **Marks** *(new)*

**Teacher sidebar:** Dashboard · **My Students** *(new)* · Attendance · Marks · Messages

**Student sidebar:** Dashboard · Attendance · Marks · Messages

---

### 6.3 Page Components

| Page | Charts | Key Features |
|------|--------|-------------|
| `Login` | — | Glassmorphism, role quick-fill |
| `AdminDashboard` | BarChart, PieChart | Live stats |
| `ManageStudents` | — | Auto roll number badge, CRUD |
| `ManageTeachers` | — | Auto teacher ID chip, CRUD |
| `ManageClasses` | — | Class/section management |
| `ManageSubjects` | — | Subject + teacher assignment |
| `AdminMarks` *(new)* | BarChart (grades) | Grade distribution, filter by student/subject/exam |
| `TeacherDashboard` | — | My subjects, stats |
| `MyStudents` *(new)* | — | Class filter, roll number chips, search |
| `MarkAttendance` *(fixed)* | — | Auto-loads students per class, color-coded rows |
| `UpdateMarks` | — | Subject filter, add marks dialog |
| `SendMessage` | — | Compose, priority, sent list |
| `StudentDashboard` | PieChart (attendance) | Attendance rate, avg score |
| `ViewAttendance` | — | Per-subject cards + full table |
| `ViewMarks` | RadarChart | Performance by subject |
| `ViewMessages` | — | Priority-colored inbox |

---

## 7. Authentication & Authorization

### Flow

```
Client → POST /api/auth/login { email, password }
       ← { token, user: { _id, name, email, role } }
       → localStorage.setItem('schoolUser', JSON.stringify({ ...user, token }))

Subsequent requests:
       → Authorization: Bearer <token>   (via Axios interceptor)

Backend:
       → protect()   — decodes JWT → req.user
       → authorize() — checks req.user.role
```

### Token Details

| Property | Value |
|----------|-------|
| Algorithm | HS256 |
| Payload | `{ id: user._id }` |
| Expiry | 30 days |
| Secret | `JWT_SECRET` in .env |

### Role Guards

```
/api/admin/*    → authorize('admin')
/api/teacher/*  → authorize('teacher', 'admin')
/api/student/*  → authorize('student', 'admin')
```

---

## 8. Auto ID Generation System

### Student Roll Numbers

**Format:** `<ClassName><Section><3-digit-sequence>` → e.g., `10A001`

```js
// In adminController.js
async function generateRollNumber(classId) {
  const cls = await Class.findById(classId);
  const prefix = `${cls.name}${cls.section}`;
  // Find all students with this prefix and extract their sequence numbers
  const existing = await User.find({ rollNumber: new RegExp(`^${prefix}`) });
  const maxSeq = existing.reduce((max, u) => {
    const n = parseInt(u.rollNumber.slice(prefix.length));
    return n > max ? n : max;
  }, 0);
  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
}
```

- On **create**: auto-generated and saved
- On **class change**: a **new roll number is generated** for the new class
- **Gap-safe**: uses max sequence, not count — deleting a student won't cause reuse

### Teacher IDs

**Format:** `TCH<3-digit-sequence>` → e.g., `TCH001`

```js
async function generateTeacherId() {
  const existing = await User.find({ teacherId: /^TCH/ });
  const maxSeq = existing.reduce((max, u) => {
    const n = parseInt(u.teacherId.slice(3));
    return n > max ? n : max;
  }, 0);
  return `TCH${String(maxSeq + 1).padStart(3, '0')}`;
}
```

### Database Enforcement

```js
// In User.js — sparse: true means null values are NOT indexed
userSchema.index({ rollNumber: 1 }, { unique: true, sparse: true });
userSchema.index({ teacherId: 1  }, { unique: true, sparse: true });
```

---

## 9. Setup & Installation Guide

### Step 1 — Start MongoDB

```bash
net start MongoDB     # Windows service
# OR
mongod                # direct
```

### Step 2 — Backend

```bash
cd backend
npm install
npm run dev
# → http://localhost:5000
```

### Step 3 — Seed Data

```bash
cd backend
npm run seed
```

### Step 4 — Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

---

## 10. Sample Data & Test Credentials

### Users

| Role | Name | Email | Password | ID |
|------|------|-------|----------|----|
| Admin | Admin User | admin@school.com | admin123 | — |
| Teacher | Alice Johnson | teacher1@school.com | teacher123 | TCH001 |
| Teacher | Bob Smith | teacher2@school.com | teacher123 | TCH002 |
| Student | Charlie Davis | student1@school.com | student123 | 10A001 |
| Student | Diana Prince | student2@school.com | student123 | 10A002 |
| Student | Ethan Hunt | student3@school.com | student123 | 10B001 |
| Student | Fiona Green | student4@school.com | student123 | 10B002 |
| Student | George Brown | student5@school.com | student123 | 10A003 |

### Seeded Data Summary

| Type | Count | Details |
|------|-------|---------|
| Classes | 2 | 10-A (3 students), 10-B (2 students) |
| Subjects | 3 | Mathematics (10A), Science (10A), English (10B) |
| Attendance | 112 | 14 school days × 2 subjects (10A) + 14 days × 1 subject (10B) |
| Marks | 29 | quiz + midterm + assignment + final per student per subject |
| Messages | 3 | From teachers to respective class students |

### Student Attendance Patterns (14 days)

| Student | Pattern | Profile |
|---------|---------|---------|
| Charlie Davis | PPPPPPPPPPPPPP | Perfect attendance |
| Diana Prince | PPLPPAPPPPLPPP | 1 absent, 2 late |
| George Brown | PPPPPPPPPPAPPP | 1 absent |
| Ethan Hunt | PPPPAPLPPPPAPP | 2 absents |
| Fiona Green | PPPAPLPPPPPPPP | 1 absent, 1 late |

---

## 11. Key Features by Role

### 🔴 Admin

- **Dashboard**: Live counts with bar chart (students per class) and pie chart overview
- **Manage Students**: CRUD — roll number auto-generated from class selection; read-only badge in UI
- **Manage Teachers**: CRUD — teacher ID auto-generated; gradient chip in table
- **Manage Classes**: Create class/section, assign class teacher
- **Manage Subjects**: Create with unique code, auto-links to class and teacher
- **View Marks** *(new)*: Grade distribution bar chart + filterable table by student, subject, exam type; shows "Marked By" teacher

### 🟡 Teacher

- **Dashboard**: Count of subjects, students, attendance marked
- **My Students** *(new)*: Full student list with class filter dropdown, search, roll number chips, avatar table
- **Mark Attendance** *(fixed)*: Loads class list from `/teacher/classes` (not admin endpoint); students auto-load on class selection; row colors reflect status; subject dropdown filters by class
- **Update Marks**: Per-subject filter, add/update marks dialog, grade preview
- **Send Message**: Priority-coded compose, recipient targeting, sent history

### 🟢 Student

- **Dashboard**: Attendance rate %, average score %, messages count; attendance doughnut chart
- **View Attendance**: Per-subject summary cards + full table
- **View Marks**: Radar chart (performance by subject) + exam table with grade chips
- **View Messages**: Priority-colored inbox; auto-marks read on open

---

## 12. Architecture Decisions

### Single `User` Model for All Roles
One collection for admin, teacher, student. The `role` field drives all permission decisions. Simplifies authentication — one login endpoint handles all roles.

### Sparse Unique Indexes
`rollNumber` and `teacherId` are `{ unique: true, sparse: true }`. This means:
- Students have unique roll numbers
- Teachers have unique teacher IDs
- Admin users (who have neither) don't trigger constraint violations on `null` values

### Mongoose `bulkWrite` for Attendance
Idempotent — teacher can re-mark without creating duplicates. Single DB round-trip for all students.

### `findOneAndUpdate` with `upsert` for Marks
Re-entering marks for the same student/subject/examType updates — doesn't duplicate.

### React Context Instead of Redux
Auth state is shallow (user object + token). Context avoids Redux boilerplate.

### Auto ID Generation — Max Sequence vs Count
Using max sequence (not `count`) means deleted IDs don't cause collisions:
- 3 students → `10A001, 10A002, 10A003`
- Delete `10A002` → next student gets `10A004` (not `10A003` which would collide)

---

## 13. Known Gotchas & Fixes

### `insertMany` Bypasses Pre-Save Hooks
**Problem**: `User.insertMany([...])` skips Mongoose `pre('save')` middleware — passwords stored as plain text, login fails.

**Solution**: Manually hash with `bcrypt.hash()` before calling `insertMany`:
```js
const hashed = await bcrypt.hash('student123', 10);
await User.insertMany([{ ..., password: hashed }]);
```

### Teacher Calling Admin-Only Class Endpoint
**Problem**: `MarkAttendance.jsx` originally called `GET /api/admin/classes` — returns 403 for teachers.

**Fix**: Added `GET /api/teacher/classes` endpoint that returns only classes where the teacher has subjects.

### Students Not Filtered by Class in Attendance
**Problem**: Loading students fetched all students across all teacher's subjects, ignoring the selected class.

**Fix**: Added `?classId=` query param to `/teacher/students` — backend filters to only students in that specific class.

### Teacher's "My Students" Page Missing
**Problem**: Sidebar linked to `/teacher/students` but no route or component existed — click redirected to root.

**Fix**: Created `MyStudents.jsx` and added the route in `App.jsx`.

---

## 14. Environment Variables

### Backend (`backend/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | App environment |
| `PORT` | `5000` | Express server port |
| `MONGO_URI` | `mongodb://localhost:27017/school_management` | MongoDB connection string |
| `JWT_SECRET` | (set in file) | Secret key for JWT signing |
| `JWT_EXPIRE` | `30d` | Token expiry duration |

### Frontend

No `.env` needed for development. API URL is set in `src/api/axios.js`:
```js
baseURL: 'http://localhost:5000/api'
```

For production:
```env
VITE_API_URL=https://your-backend.com/api
```

---

## Project Info

| Field | Value |
|-------|-------|
| Project Name | EduManage Pro |
| Version | 2.0 |
| Stack | MERN (MongoDB, Express, React, Node) |
| Frontend Port | 5173 (Vite) |
| Backend Port | 5000 (Express) |
| Auth | JWT HS256, 30-day expiry |
| UI Library | Material UI v5 |
| Charts | Recharts |
| Total API Endpoints | 28 |
| Total Frontend Pages | 14 |
