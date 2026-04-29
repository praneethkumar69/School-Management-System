# 🎓 EduManage Pro — Complete Project Explanation

---

## What is This Project?

**EduManage Pro** is a **web-based School Management System** that replaces paper-based school processes with a digital platform. Three types of users — Admin, Teacher, and Student — each get their own secure dashboard with features tailored to their role.

Think of it like this:
- The **Admin** is the school principal — manages everything, views all marks
- The **Teacher** marks attendance per class, enters student marks, sends notices, views their students
- The **Student** logs in to check their attendance, marks, and messages

Everything is connected through a **REST API** — the browser (frontend) talks to the server (backend), which reads and writes data to a database.

---

## The Big Picture — How the 4 Parts Connect

```
┌─────────────────────────────────────────────────────────────────┐
│                          BROWSER                                │
│                                                                 │
│   React.js Frontend (Vite, port 5173)                           │
│   ┌─────────────┐  ┌──────────────┐  ┌────────────────────┐    │
│   │ Admin       │  │ Teacher      │  │ Student            │    │
│   │ Dashboard   │  │ Dashboard    │  │ Dashboard          │    │
│   │ + Marks     │  │ + MyStudents │  │ + Marks/Attendance │    │
│   └─────────────┘  └──────────────┘  └────────────────────┘    │
│           │                │                 │                  │
│           └────────────────┴─────────────────┘                  │
│                            │ Axios HTTP Requests                 │
│                            │ (with JWT token in header)          │
└────────────────────────────┼────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│              Node.js + Express.js Server (port 5000)            │
│                                                                 │
│  ┌───────────────┐  ┌──────────────────────────────┐            │
│  │ JWT Middleware │  │ Role Guard (admin/teacher/   │            │
│  │ (verify token) │  │           student)           │            │
│  └───────────────┘  └──────────────────────────────┘            │
│  Routes → Controllers → Business Logic                          │
│  + Auto ID Generation (rollNumber, teacherId)                   │
└────────────────────────────┼────────────────────────────────────┘
                             │ Mongoose Queries
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│              MongoDB Database (port 27017)                      │
│                                                                 │
│  Users │ Classes │ Subjects │ Attendance │ Marks │ Messages     │
│                                                                 │
│  Sparse unique indexes: rollNumber, teacherId                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Part 1 — The Database (MongoDB)

MongoDB is a **NoSQL database** — instead of tables like Excel, it stores data as **documents** (similar to JSON objects). Each type of data has its own **collection**.

### Why MongoDB?
- Flexible schema — easy to store different fields for admin, teacher, student in one collection
- JSON-like documents match JavaScript perfectly
- Great for reference-heavy data using ObjectId references
- `sparse` unique indexes allow null values without constraint violations

---

### The 6 Collections

---

#### 1. `users` Collection

Stores **all three types of users** in one collection. The `role` field tells the system who they are.

```json
{
  "_id": "ObjectId",
  "name": "Alice Johnson",
  "email": "teacher1@school.com",
  "password": "$2b$10$...",          ← bcrypt hash (NEVER plain text)
  "role": "teacher",                 ← "admin" | "teacher" | "student"
  "teacherId": "TCH001",             ← AUTO-GENERATED for teachers
  "rollNumber": null,                ← null for teachers (sparse index ignores it)
  "subjects": ["ObjectId", "..."],   ← only for teachers
  "class": null,                     ← only for students
  "phone": "9876543210",
  "gender": "Female",
  "isActive": true
}
```

**Key design choices:**
- One collection for all roles avoids duplicating login logic
- `rollNumber` and `teacherId` both have `{ unique: true, sparse: true }` indexes — `null` values don't conflict
- Passwords are **never** stored plain — only bcrypt hashes

---

#### 2. `classes` Collection

Represents a school class (e.g., Class 10-A).

```json
{
  "_id": "ObjectId",
  "name": "10",
  "section": "A",
  "classTeacher": "ObjectId → users",
  "students": ["ObjectId", "..."],
  "subjects": ["ObjectId", "..."]
}
```

**Key design choice:** Unique index on `{ name, section }` prevents two "10-A" classes.

---

#### 3. `subjects` Collection

A subject belongs to one class and is taught by one teacher.

```json
{
  "_id": "ObjectId",
  "name": "Mathematics",
  "code": "MATH10",
  "class": "ObjectId → classes",
  "teacher": "ObjectId → users",
  "description": "..."
}
```

When a subject is created, the backend **automatically** adds it to:
- The class's `subjects` array
- The teacher's `subjects` array

---

#### 4. `attendance` Collection

Records one attendance entry per student, per subject, per date.

```json
{
  "student": "ObjectId → users",
  "subject": "ObjectId → subjects",
  "class": "ObjectId → classes",
  "markedBy": "ObjectId → users",
  "date": "2024-05-01T00:00:00Z",
  "status": "present"
}
```

**Key design choice:** Compound unique index on `{ student, subject, date }` — re-marking **updates** the record instead of creating a duplicate.

---

#### 5. `marks` Collection

Stores exam results for each student, per subject, per exam type.

```json
{
  "student": "ObjectId → users",
  "subject": "ObjectId → subjects",
  "markedBy": "ObjectId → users",
  "examType": "midterm",
  "marksObtained": 85,
  "totalMarks": 100,
  "grade": "A",
  "remarks": "Good work!"
}
```

**Key design choice:** Grade is **automatically calculated** based on percentage. Teachers never pick a grade manually.

| % Range | Grade |
|---------|-------|
| ≥ 95% | A+ |
| ≥ 85% | A |
| ≥ 75% | B+ |
| ≥ 65% | B |
| ≥ 55% | C+ |
| ≥ 45% | C |
| ≥ 35% | D |
| < 35% | F |

---

#### 6. `messages` Collection

Teachers send announcements to students.

```json
{
  "from": "ObjectId → users",
  "to": ["ObjectId", "..."],
  "class": "ObjectId → classes",
  "subject": "Mid-term Exam Schedule",
  "content": "Exam on 5th May...",
  "priority": "high",
  "isRead": [
    { "user": "ObjectId", "readAt": "Date" }
  ]
}
```

**Key design choice:** `isRead` is an array of objects — each user's read status is tracked individually. When a student fetches messages, unread ones are automatically marked as read.

---

## Part 2 — The Backend (Node.js + Express.js)

The backend is an **HTTP server** that:
1. Listens for requests from the frontend
2. Verifies the JWT token
3. Checks the user's role
4. Runs business logic
5. Talks to MongoDB via Mongoose
6. Returns a JSON response

---

### File-by-File Breakdown

---

#### `server.js` — Entry Point

```
Request comes in
      ↓
CORS check (allows port 5173)
      ↓
JSON body parser
      ↓
Route matching (/api/auth, /api/admin, /api/teacher, /api/student)
      ↓
Middleware (JWT check → role check)
      ↓
Controller function
      ↓
JSON response
      ↓
If error → errorMiddleware catches it
```

---

#### `middleware/authMiddleware.js` — Security Layer

Two functions that chain together:

**`protect()`** — Verifies the JWT:
```
1. Extract token from Authorization: Bearer <token>
2. jwt.verify(token, JWT_SECRET) → decode payload
3. User.findById(payload.id) → attach to req.user
4. Call next()
```

**`authorize(...roles)`** — Checks role:
```
authorize('admin') → if req.user.role !== 'admin' → throw 403
```

Used on every protected route:
```js
router.get('/stats', protect, authorize('admin'), getDashboardStats);
```

---

#### `controllers/adminController.js` — Admin Business Logic

**Auto ID Generation:**

```js
// Student Roll Number: ClassSection + padded sequence
async function generateRollNumber(classId) {
  const cls = await Class.findById(classId);
  const prefix = `${cls.name}${cls.section}`;  // e.g., "10A"
  const existing = await User.find({ rollNumber: /^10A/ });
  const maxSeq = Math.max(0, ...existing.map(u => parseInt(u.rollNumber.slice(3))));
  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;  // → "10A004"
}

// Teacher ID: TCH + padded sequence
async function generateTeacherId() {
  const existing = await User.find({ teacherId: /^TCH/ });
  const maxSeq = Math.max(0, ...existing.map(u => parseInt(u.teacherId.slice(3))));
  return `TCH${String(maxSeq + 1).padStart(3, '0')}`;  // → "TCH003"
}
```

**Why max instead of count?** — If you have `10A001, 10A002, 10A003` and delete `10A002`, the next student should be `10A004` not `10A003` (which would be a valid but confusing reuse).

**Admin Marks View** (`getAllMarks`):
```js
const getAllMarks = asyncHandler(async (req, res) => {
  const { studentId, subjectId, examType } = req.query;
  const filter = {};
  if (studentId) filter.student = studentId;
  if (subjectId) filter.subject = subjectId;
  if (examType)  filter.examType = examType;

  const marks = await Mark.find(filter)
    .populate('student', 'name rollNumber')
    .populate('subject', 'name code')
    .populate('markedBy', 'name')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: marks.length, marks });
});
```

---

#### `controllers/teacherController.js` — Teacher Business Logic

**`getMyClasses()`** — NEW:
Returns only classes where the teacher has at least one subject — prevents teachers from seeing unrelated classes.

```js
const getMyClasses = asyncHandler(async (req, res) => {
  const teacher = await User.findById(req.user._id).populate('subjects');
  const subjectIds = teacher.subjects.map(s => s._id);
  const classes = await Class.find({ subjects: { $in: subjectIds } })
    .populate('students', 'name email rollNumber')
    .populate('subjects', 'name code');
  res.json({ success: true, classes });
});
```

**`getMyStudents(classId?)`** — FIXED:
Now accepts an optional `?classId=` filter and queries `User` directly instead of going through `Class.populate()`:

```js
const getMyStudents = asyncHandler(async (req, res) => {
  const { classId } = req.query;
  // ...find relevant classes...
  const studentIds = [...new Set(relevantClasses.flatMap(c => c.students.map(id => id.toString())))];
  const students = await User.find({ _id: { $in: studentIds }, role: 'student' })
    .populate('class', 'name section')
    .select('-password')
    .sort({ rollNumber: 1 });
  res.json({ success: true, students });
});
```

**`markAttendance()`** — Uses bulk write for efficiency:
```js
const ops = records.map(r => ({
  updateOne: {
    filter: { student: r.studentId, subject: subjectId, date: attendanceDate },
    update: { $set: { status: r.status, markedBy: req.user._id, ... } },
    upsert: true,   // create if not exists, update if exists
  }
}));
await Attendance.bulkWrite(ops);
```

---

#### `controllers/studentController.js` — Student Business Logic

**`getMyAttendance()`**:
- Fetches all attendance for this student
- Groups by subject to build summary cards (present/absent/late counts + %)

**`getMyMessages()`**:
- Fetches messages where `to` contains the student's ID OR `to` is empty (broadcast)
- Auto-marks unread messages as read in one `updateMany` call

---

## Part 3 — The API (REST Routes)

REST = **RE**presentational **S**tate **T**ransfer. Each URL represents a resource, HTTP method defines the action.

```
GET    /api/admin/students      → fetch all students
POST   /api/admin/students      → create a student (roll number auto-generated)
PUT    /api/admin/students/:id  → update student
DELETE /api/admin/students/:id  → delete student
GET    /api/admin/marks         → view all marks (filterable)
GET    /api/teacher/classes     → teacher's own classes (NEW)
GET    /api/teacher/students?classId=xxx → filtered students (NEW)
```

### How a Request Flows (Example: Admin adds a student)

```
1. Admin fills form → clicks "Create"
2. API.post('/admin/students', formData)
3. Axios interceptor: adds Authorization: Bearer <token>
4. Backend: CORS → JSON parse → /api/admin/students
5. protect(): decode JWT → req.user = admin
6. authorize('admin'): role check ✓
7. createStudent():
   a. Check email uniqueness
   b. generateRollNumber(classId) → "10A004"
   c. User.create({ rollNumber: "10A004", ... })
   d. Pre-save hook: bcrypt hashes password
   e. Class.findByIdAndUpdate → $addToSet students
8. res.status(201).json({ success: true, student })
9. Frontend: dialog closes → table re-fetches
```

---

## Part 4 — The Frontend (React.js)

The frontend is a **Single Page Application (SPA)** — the browser loads one HTML page, and JavaScript handles all navigation without full page reloads.

---

### Auth Context — Global Login State

The `AuthContext` solves "how does every component know who is logged in?":

```
┌──────────────── AuthProvider (wraps entire app) ─────────────────┐
│                                                                   │
│  State: { user, loading, error }                                 │
│  Functions: login(), logout()                                     │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │  Navbar      │  │  Sidebar     │  │  Any Page Component  │   │
│  │  useAuth()   │  │  useAuth()   │  │  useAuth()           │   │
│  │  → user.name │  │  → user.role │  │  → login, logout     │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
└───────────────────────────────────────────────────────────────────┘
```

When `login()` is called:
1. POST to `/api/auth/login`
2. Store `{ name, email, role, token }` in `localStorage` (survives refresh)
3. Set React state → triggers re-render everywhere

When `logout()` is called:
1. Remove from `localStorage`
2. Set `user` to `null` → all protected routes redirect to `/login`

---

### Axios Instance — Centralized HTTP

```js
const API = axios.create({ baseURL: 'http://localhost:5000/api' });

// Before every request: auto-attach token
API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('schoolUser') || '{}');
  if (user?.token) config.headers.Authorization = `Bearer ${user.token}`;
  return config;
});

// After every response: handle 401
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('schoolUser');
      window.location.href = '/login';  // expired token → force re-login
    }
    return Promise.reject(error);
  }
);
```

Every single API call automatically has the correct auth header — no manual token management anywhere.

---

### ProtectedRoute — Frontend Access Control

```jsx
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={dashMap[user.role]} />;  // wrong role → own dashboard
  }
  return children;
};
```

Even if someone manually types `/admin` as a teacher, they get redirected to `/teacher`.

---

### Component Architecture

```
App.jsx (Router + MUI Theme)
  └── AuthProvider
       ├── /login → Login.jsx
       │
       ├── /admin → ProtectedRoute ['admin']
       │    └── DashboardLayout (Navbar + Sidebar + Outlet)
       │         ├── /admin          → AdminDashboard
       │         ├── /admin/students → ManageStudents (auto roll badge)
       │         ├── /admin/teachers → ManageTeachers (auto ID chip)
       │         ├── /admin/classes  → ManageClasses
       │         ├── /admin/subjects → ManageSubjects
       │         └── /admin/marks    → AdminMarks ★ NEW
       │
       ├── /teacher → ProtectedRoute ['teacher']
       │    └── DashboardLayout
       │         ├── /teacher            → TeacherDashboard
       │         ├── /teacher/students   → MyStudents ★ NEW
       │         ├── /teacher/attendance → MarkAttendance ★ FIXED
       │         ├── /teacher/marks      → UpdateMarks
       │         └── /teacher/messages   → SendMessage
       │
       └── /student → ProtectedRoute ['student']
            └── DashboardLayout
                 ├── /student            → StudentDashboard
                 ├── /student/attendance → ViewAttendance
                 ├── /student/marks      → ViewMarks
                 └── /student/messages   → ViewMessages
```

---

### New & Fixed Pages

#### AdminMarks (NEW) — `/admin/marks`
- **Grade distribution bar chart**: color-coded by grade (A+=green → F=red)
- **Summary stats**: Total records, Average score%, Top score%
- **Filterable table**: by student, subject, exam type, or name/roll search
- **Marked By column**: shows which teacher entered the marks
- **Percentage color**: green ≥75%, amber ≥50%, red <50%

#### MyStudents (NEW) — `/teacher/students`
- Lists all students in the teacher's classes
- **Class filter** dropdown: instantly loads students for that class only
- **Search bar**: filter by name, email, or roll number
- **Student count chip**: live count visible at top right
- **Roll number chip**: purple gradient badge matching admin style
- **Avatar table**: initials avatar + name + email + class + gender + status

#### MarkAttendance (FIXED) — `/teacher/attendance`
- **Was broken**: Called `/api/admin/classes` (forbidden for teachers)
- **Fixed**: Now calls `/api/teacher/classes` (teacher-scoped)
- **Was broken**: Students didn't filter by selected class
- **Fixed**: Students **auto-load** when a class is selected (no "Load Students" button)
- **Fixed**: Subject dropdown filters to only subjects in the selected class
- **Fixed**: Row background colors reflect status (red for absent, amber for late)
- **Fixed**: Save button shows student count, disabled until subject is selected

---

## Part 5 — Authentication Flow (End to End)

### Login

```
1. User types email + password
2. React Hook Form validates
3. login() from AuthContext called
4. POST /api/auth/login { email, password }
5. Backend: User.findById(email).select('+password')
6. bcrypt.compare(inputPassword, storedHash)
7. Match! → jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' })
8. Returns { token, user: { _id, name, email, role } }
9. Frontend: localStorage.setItem('schoolUser', ...)
10. Navigate to /admin or /teacher or /student
```

### Token Expiry

```
1. Token expires after 30 days
2. Next API call → server returns 401
3. Axios response interceptor catches 401
4. Clears localStorage
5. Redirects to /login
```

---

## Part 6 — The Seed Script (`seed.js`)

`seed.js` fills the empty database with realistic sample data.

**What it creates:**
```
1 Admin
2 Teachers (TCH001, TCH002)
5 Students (10A001, 10A002, 10A003, 10B001, 10B002)
2 Classes (10-A: 3 students, 10-B: 2 students)
3 Subjects (MATH10, SCI10, ENG10B)
112 Attendance records (14 school days × 2 subjects for 10A + 14 × 1 for 10B)
29 Mark records (quiz + midterm + assignment + final, auto-graded)
3 Messages
```

**Critical: Why passwords are manually hashed:**
```js
// insertMany() BYPASSES the pre-save hook (which hashes the password)
// Without this, passwords are stored as plain text and login FAILS

const studentPassword = await bcrypt.hash('student123', 10);
await User.insertMany([
  { ..., password: studentPassword }  // ← already hashed
]);
```

Teachers and admin use `User.create()` which **does** trigger the pre-save hook, so they're fine. Only `insertMany` needs manual hashing.

**Attendance patterns:**
```
'PPPPPPPPPPPPPP'  → Charlie (perfect)
'PPLPPAPPPPLPPP'  → Diana (1 absent, 2 late)
'PPPPAPLPPPPAPP'  → Ethan (2 absents)
'PPPAPLPPPPPPPP'  → Fiona (1 absent, 1 late)
'PPPPPPPPPPAPPP'  → George (1 absent)
```

---

## Part 7 — How Each Feature Works

### Admin Views All Student Marks

1. Admin clicks **"Marks"** in sidebar → `GET /api/admin/marks`
2. Backend: `Mark.find({}).populate('student').populate('subject').populate('markedBy')`
3. Frontend renders grade distribution bar chart
4. Table shows: Student, Roll No., Subject, Exam Type, Score, %, Grade, Marked By
5. Admin can filter by student dropdown, subject dropdown, exam type, or free-text search
6. Percentage is color-coded (green/amber/red) at a glance

### Teacher Views Their Students

1. Teacher clicks **"My Students"** in sidebar → `GET /api/teacher/students`
2. Backend: finds teacher's subjects → finds classes → finds student IDs → fetches full `User` docs with class populated
3. Teacher can filter by class (re-fetches with `?classId=`) or search by name/roll
4. Students display with roll number chips, avatar, class badge

### Teacher Marks Attendance

1. Teacher selects **Class** → students auto-load from `GET /api/teacher/students?classId=xxx`
2. Teacher selects **Subject** (filtered to this class's subjects)
3. Teacher selects **Date**
4. Each student row shows Present / Absent / Late buttons (colored by current status)
5. Click **"Save Attendance (N students)"** → `POST /api/teacher/attendance`
6. Backend: `Attendance.bulkWrite([...upserts...])` — one DB call for all
7. Re-marking the same session updates — never duplicates

### Student Views Marks

1. Student opens **"My Marks"** → `GET /api/student/marks`
2. Backend: `Mark.find({ student: req.user._id }).populate('subject')`
3. Returns marks grouped by subject
4. Frontend:
   - **Radar chart**: axis per subject, value = avg score% — performance "shape" at a glance
   - **Table**: every exam with grade chip (green A/B, yellow C, red D/F)

---

## Part 8 — Design Decisions Summary

| Decision | Reason |
|----------|--------|
| Single `User` model for all roles | One login endpoint, one JWT decode, role drives everything |
| Sparse unique indexes | Allows null values for fields that don't apply to every role |
| Auto ID generation (max sequence) | Gap-safe — delete doesn't cause ID reuse/collision |
| `bulkWrite` for attendance | Idempotent, efficient — single DB call for all students |
| `findOneAndUpdate` + upsert for marks | Re-entering marks updates instead of duplicating |
| Teacher's own `/classes` endpoint | Teachers must not see classes they don't teach |
| `classId` filter on `/students` | Attendance page needs only students of the selected class |
| Manual `bcrypt.hash` in seed | `insertMany` skips Mongoose pre-save hooks |
| React Context (not Redux) | Auth state is shallow — Redux is overkill |
| Recharts | Native JSX API, no D3 knowledge, responsive by default |
| `express-async-handler` | Eliminates `try/catch` in every controller |

---

## Part 9 — Technology Choices

| Technology | Role | Why |
|-----------|------|-----|
| MongoDB | Database | Flexible JSON documents; perfect for nested arrays |
| Mongoose | DB Interface | Schemas, hooks (auto-hash, auto-grade), populate for joins |
| Express.js | HTTP Server | Minimal, fast, middleware pattern ideal for auth chains |
| JWT | Auth Tokens | Stateless — server stores no sessions |
| bcryptjs | Password Hash | Industry standard; slow enough to resist brute-force |
| React 18 | UI Library | Component-based, hooks = clean state |
| Vite | Build Tool | Instant hot reload, much faster than CRA |
| React Router v6 | Navigation | Nested routes = shared layouts |
| Material UI v5 | Components | Pre-built, accessible, themeable |
| Recharts | Charts | React-native API, no D3 needed |
| Axios | HTTP Client | Interceptors for global auth header |
| React Hook Form | Forms | Minimal re-renders, built-in validation |
| Context API | Global State | Auth is simple/shallow — no Redux needed |
| Nodemon | Dev Tool | Auto-restart on file changes |
| dotenv | Config | Keeps secrets out of source code |
