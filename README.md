# 🎓 EduManage Pro — School Management System

A complete full-stack **School Management System** built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js).

---

## 🚀 Features

### Roles
| Role | Capabilities |
|------|-------------|
| **Admin** | Manage students, teachers, classes, subjects; view marks; dashboard stats |
| **Teacher** | View own students, mark attendance per class, add/update marks, send messages |
| **Student** | View own attendance, marks, and received messages |

### Technical Highlights
- JWT-based authentication with role-based authorization
- Auto-generated student roll numbers (`ClassSection + Sequence`, e.g. `10A001`)
- Auto-generated teacher IDs (`TCH + Sequence`, e.g. `TCH001`)
- Sparse unique database indexes on `rollNumber` and `teacherId`
- RESTful API with MVC structure
- Data visualization with Recharts (bar, pie, radar, grade distribution charts)
- Material UI v5 with custom dark sidebar + glassmorphism login
- Responsive layout with micro-animations
- Form validation with React Hook Form
- Axios interceptors for auth token management

---

## 📁 Project Structure

```
School Management System/
├── backend/               # Express.js API (port 5000)
│   ├── config/            # MongoDB connection
│   ├── controllers/       # Business logic (auth, admin, teacher, student)
│   ├── middleware/        # JWT auth + error handling
│   ├── models/            # Mongoose schemas
│   ├── routes/            # Express routers
│   ├── utils/             # JWT generator
│   ├── seed.js            # Sample data seeder
│   └── server.js          # Entry point
│
└── frontend/              # React + Vite app (port 5173)
    └── src/
        ├── api/           # Axios instance with interceptors
        ├── components/    # Navbar, Sidebar, StatCard, ChartCard, ProtectedRoute
        ├── context/       # Auth context (global state)
        └── pages/
            ├── admin/     # Dashboard, Students, Teachers, Classes, Subjects, Marks
            ├── teacher/   # Dashboard, MyStudents, Attendance, Marks, Messages
            └── student/   # Dashboard, Attendance, Marks, Messages
```

---

## ⚙️ Prerequisites

- [Node.js](https://nodejs.org) v18 or later
- [MongoDB](https://www.mongodb.com/try/download/community) (running locally on port 27017)

---

## 🛠️ Setup Instructions

### 1. Start MongoDB

```bash
# Windows (if installed as a service):
net start MongoDB

# Or run directly:
mongod
```

### 2. Install & Start the Backend

```bash
cd backend
npm install
npm run dev
```

API starts at: **http://localhost:5000**

### 3. Seed the Database

```bash
cd backend
npm run seed
```

Expected output:
```
Connected to MongoDB
Cleared existing data
  ✓ Attendance: 112 records
  ✓ Marks: 29 records
  ✓ Messages: 3 records

✅ Database seeded successfully!
```

### 4. Install & Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

App opens at: **http://localhost:5173**

---

## 🔑 Sample Login Credentials

| Role | Email | Password | ID / Roll |
|------|-------|----------|-----------|
| Admin | admin@school.com | admin123 | — |
| Teacher | teacher1@school.com | teacher123 | TCH001 |
| Teacher | teacher2@school.com | teacher123 | TCH002 |
| Student | student1@school.com | student123 | 10A001 |
| Student | student2@school.com | student123 | 10A002 |
| Student | student3@school.com | student123 | 10B001 |
| Student | student4@school.com | student123 | 10B002 |
| Student | student5@school.com | student123 | 10A003 |

---

## 🌐 API Endpoints Summary

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Login & get JWT |
| GET | /api/auth/me | Get current user profile |
| PUT | /api/auth/password | Update own password |

### Admin (requires admin JWT)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/stats | Dashboard statistics |
| GET/POST | /api/admin/students | List / create students (roll number auto-generated) |
| PUT/DELETE | /api/admin/students/:id | Update / delete student |
| GET/POST | /api/admin/teachers | List / create teachers (teacher ID auto-generated) |
| PUT/DELETE | /api/admin/teachers/:id | Update / delete teacher |
| GET/POST | /api/admin/classes | List / create classes |
| PUT/DELETE | /api/admin/classes/:id | Update / delete class |
| GET/POST | /api/admin/subjects | List / create subjects |
| PUT/DELETE | /api/admin/subjects/:id | Update / delete subject |
| GET | /api/admin/marks | View all student marks (filterable) |

### Teacher (requires teacher JWT)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/teacher/dashboard | Teacher stats |
| GET | /api/teacher/classes | Classes where teacher teaches |
| GET | /api/teacher/students?classId= | Students in teacher's classes (filterable by class) |
| GET/POST | /api/teacher/attendance | View / mark bulk attendance |
| GET/POST | /api/teacher/marks | View / add marks |
| GET/POST | /api/teacher/messages | View sent / send new messages |

### Student (requires student JWT)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/student/dashboard | Summary stats |
| GET | /api/student/attendance | My attendance records + per-subject summary |
| GET | /api/student/marks | My marks grouped by subject |
| GET | /api/student/messages | My inbox (marks messages as read) |

---

## 🗄️ MongoDB Schemas

| Model | Key Fields |
|-------|-----------|
| **User** | name, email, password (bcrypt), role, `rollNumber` (sparse unique), `teacherId` (sparse unique), class, subjects, gender, isActive |
| **Class** | name, section (unique pair), classTeacher, students[], subjects[] |
| **Subject** | name, code (unique), class, teacher |
| **Attendance** | student, subject, class, markedBy, date, status (present/absent/late) — unique per student+subject+date |
| **Mark** | student, subject, examType (quiz/midterm/final/assignment), marksObtained, totalMarks, grade (auto-calculated), markedBy |
| **Message** | from, to[], class, subject, content, priority, isRead[] |

---

## 🛡️ Environment Variables (`backend/.env`)

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/school_management
JWT_SECRET=school_mgmt_super_secret_jwt_key_2024
JWT_EXPIRE=30d
```

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend Framework | React 18 + Vite |
| UI Library | Material UI v5 |
| Charts | Recharts |
| HTTP | Axios |
| Routing | React Router v6 |
| Forms | React Hook Form |
| Backend | Express.js 4 |
| Auth | JWT + bcryptjs |
| Database | MongoDB + Mongoose |
| Dev Server | Nodemon |

---

## 🔒 Important Notes

- **Student passwords** in `seed.js` are hashed with `bcrypt.hash()` before `insertMany()` — because `insertMany` bypasses Mongoose pre-save hooks.
- **Roll numbers** and **teacher IDs** are automatically generated and cannot be manually entered in the UI.
- If you delete a student/teacher and create a new one, the sequence continues from the highest existing number (gap-safe).
