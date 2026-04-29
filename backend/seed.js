/**
 * Seed Script — populates the database with sample data for testing.
 * Run: npm run seed
 *
 * Sample credentials:
 *   Admin:   admin@school.com      / admin123
 *   Teacher: teacher1@school.com   / teacher123  (ID: TCH001)
 *   Teacher: teacher2@school.com   / teacher123  (ID: TCH002)
 *   Student: student1@school.com   / student123  (Roll: 10A001)
 *   Student: student2@school.com   / student123  (Roll: 10A002)
 *   Student: student3@school.com   / student123  (Roll: 10B001)
 *   Student: student4@school.com   / student123  (Roll: 10B002)
 *   Student: student5@school.com   / student123  (Roll: 10A003)
 */

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const dotenv   = require('dotenv');
dotenv.config();

const User       = require('./models/User');
const Class      = require('./models/Class');
const Subject    = require('./models/Subject');
const Attendance = require('./models/Attendance');
const Mark       = require('./models/Mark');
const Message    = require('./models/Message');

// ── Helpers ────────────────────────────────────────────────────────────────────
const calculateGrade = (obtained, total) => {
  const p = (obtained / total) * 100;
  if (p >= 95) return 'A+';
  if (p >= 85) return 'A';
  if (p >= 75) return 'B+';
  if (p >= 65) return 'B';
  if (p >= 55) return 'C+';
  if (p >= 45) return 'C';
  if (p >= 35) return 'D';
  return 'F';
};

// Returns the last N school days (Mon-Fri), oldest first
const getSchoolDays = (count) => {
  const days = [];
  const d = new Date();
  while (days.length < count) {
    d.setDate(d.getDate() - 1);
    const dow = d.getDay();
    if (dow !== 0 && dow !== 6) days.push(new Date(d));
  }
  return days.reverse();
};

// ── Seed ───────────────────────────────────────────────────────────────────────
const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear all collections
  await Promise.all([
    User.deleteMany(),
    Class.deleteMany(),
    Subject.deleteMany(),
    Attendance.deleteMany(),
    Mark.deleteMany(),
    Message.deleteMany(),
  ]);
  console.log('Cleared existing data');

  // ── Users ──────────────────────────────────────────────────────────────────
  await User.create({
    name: 'Admin User',
    email: 'admin@school.com',
    password: 'admin123',
    role: 'admin',
  });

  const teacher1 = await User.create({
    name: 'Alice Johnson',
    email: 'teacher1@school.com',
    password: 'teacher123',
    role: 'teacher',
    teacherId: 'TCH001',
    gender: 'Female',
    phone: '9876543210',
  });

  const teacher2 = await User.create({
    name: 'Bob Smith',
    email: 'teacher2@school.com',
    password: 'teacher123',
    role: 'teacher',
    teacherId: 'TCH002',
    gender: 'Male',
    phone: '9876543211',
  });

  // ── Classes ────────────────────────────────────────────────────────────────
  const class10A = await Class.create({ name: '10', section: 'A', classTeacher: teacher1._id });
  const class10B = await Class.create({ name: '10', section: 'B', classTeacher: teacher2._id });

  // ── Students ───────────────────────────────────────────────────────────────
  // Must hash manually — insertMany bypasses the pre-save hook
  const studentPassword = await bcrypt.hash('student123', 10);

  const students = await User.insertMany([
    { name: 'Charlie Davis', email: 'student1@school.com', password: studentPassword, role: 'student', rollNumber: '10A001', class: class10A._id, gender: 'Male' },
    { name: 'Diana Prince',  email: 'student2@school.com', password: studentPassword, role: 'student', rollNumber: '10A002', class: class10A._id, gender: 'Female' },
    { name: 'Ethan Hunt',    email: 'student3@school.com', password: studentPassword, role: 'student', rollNumber: '10B001', class: class10B._id, gender: 'Male' },
    { name: 'Fiona Green',   email: 'student4@school.com', password: studentPassword, role: 'student', rollNumber: '10B002', class: class10B._id, gender: 'Female' },
    { name: 'George Brown',  email: 'student5@school.com', password: studentPassword, role: 'student', rollNumber: '10A003', class: class10A._id, gender: 'Male' },
  ]);

  await Class.findByIdAndUpdate(class10A._id, { students: [students[0]._id, students[1]._id, students[4]._id] });
  await Class.findByIdAndUpdate(class10B._id, { students: [students[2]._id, students[3]._id] });

  // ── Subjects ───────────────────────────────────────────────────────────────
  const math    = await Subject.create({ name: 'Mathematics', code: 'MATH10',  class: class10A._id, teacher: teacher1._id });
  const science = await Subject.create({ name: 'Science',     code: 'SCI10',   class: class10A._id, teacher: teacher2._id });
  const english = await Subject.create({ name: 'English',     code: 'ENG10B',  class: class10B._id, teacher: teacher1._id });

  await Class.findByIdAndUpdate(class10A._id, { subjects: [math._id, science._id] });
  await Class.findByIdAndUpdate(class10B._id, { subjects: [english._id] });
  await User.findByIdAndUpdate(teacher1._id,  { subjects: [math._id, english._id] });
  await User.findByIdAndUpdate(teacher2._id,  { subjects: [science._id] });

  // ── Attendance (14 school days per student per subject) ────────────────────
  const schoolDays = getSchoolDays(14);

  // Pattern strings: 14 chars, P=present A=absent L=late
  const patterns = [
    'PPPPPPPPPPPPPP', // Charlie  — perfect
    'PPLPPAPPPPLPPP', // Diana    — a few late/absent
    'PPPPAPLPPPPAPP', // Ethan    — two absences
    'PPPAPLPPPPPPPP', // Fiona    — one absent, one late
    'PPPPPPPPPPAPPP', // George   — mostly present
  ];
  const statusMap = { P: 'present', A: 'absent', L: 'late' };

  const attendanceRows = [];

  // Class 10A students (indices 0, 1, 4) → Math & Science
  for (const idx of [0, 1, 4]) {
    const pattern = patterns[idx];
    for (let d = 0; d < schoolDays.length; d++) {
      const status = statusMap[pattern[d]] || 'present';
      attendanceRows.push(
        { student: students[idx]._id, subject: math._id,    class: class10A._id, markedBy: teacher1._id, date: schoolDays[d], status },
        { student: students[idx]._id, subject: science._id, class: class10A._id, markedBy: teacher2._id, date: schoolDays[d], status: d % 7 === 3 ? 'late' : status }
      );
    }
  }

  // Class 10B students (indices 2, 3) → English
  for (const idx of [2, 3]) {
    const pattern = patterns[idx];
    for (let d = 0; d < schoolDays.length; d++) {
      const status = statusMap[pattern[d]] || 'present';
      attendanceRows.push(
        { student: students[idx]._id, subject: english._id, class: class10B._id, markedBy: teacher1._id, date: schoolDays[d], status }
      );
    }
  }

  await Attendance.insertMany(attendanceRows);
  console.log(`  ✓ Attendance: ${attendanceRows.length} records`);

  // ── Marks (quiz, midterm, assignment, final per student per subject) ────────
  // [studentIdx, subject, teacher, examType, obtained, total]
  const rawMarks = [
    // Charlie Davis (10A) — strong student
    [0, math._id,    teacher1._id, 'quiz',       18, 20],
    [0, math._id,    teacher1._id, 'midterm',    85, 100],
    [0, math._id,    teacher1._id, 'assignment', 48, 50],
    [0, math._id,    teacher1._id, 'final',      88, 100],
    [0, science._id, teacher2._id, 'quiz',       17, 20],
    [0, science._id, teacher2._id, 'midterm',    80, 100],
    [0, science._id, teacher2._id, 'final',      82, 100],

    // Diana Prince (10A) — average student
    [1, math._id,    teacher1._id, 'quiz',       13, 20],
    [1, math._id,    teacher1._id, 'midterm',    72, 100],
    [1, math._id,    teacher1._id, 'assignment', 38, 50],
    [1, math._id,    teacher1._id, 'final',      70, 100],
    [1, science._id, teacher2._id, 'quiz',       16, 20],
    [1, science._id, teacher2._id, 'midterm',    90, 100],
    [1, science._id, teacher2._id, 'final',      86, 100],

    // Ethan Hunt (10B) — below average
    [2, english._id, teacher1._id, 'quiz',       10, 20],
    [2, english._id, teacher1._id, 'midterm',    65, 100],
    [2, english._id, teacher1._id, 'assignment', 28, 50],
    [2, english._id, teacher1._id, 'final',      58, 100],

    // Fiona Green (10B) — weak student
    [3, english._id, teacher1._id, 'quiz',        9, 20],
    [3, english._id, teacher1._id, 'midterm',    55, 100],
    [3, english._id, teacher1._id, 'assignment', 24, 50],
    [3, english._id, teacher1._id, 'final',      50, 100],

    // George Brown (10A) — top student
    [4, math._id,    teacher1._id, 'quiz',       20, 20],
    [4, math._id,    teacher1._id, 'midterm',    95, 100],
    [4, math._id,    teacher1._id, 'assignment', 50, 50],
    [4, math._id,    teacher1._id, 'final',      97, 100],
    [4, science._id, teacher2._id, 'quiz',       15, 20],
    [4, science._id, teacher2._id, 'midterm',    78, 100],
    [4, science._id, teacher2._id, 'final',      80, 100],
  ];

  const marksRows = rawMarks.map(([idx, subject, markedBy, examType, marksObtained, totalMarks]) => ({
    student: students[idx]._id,
    subject,
    markedBy,
    examType,
    marksObtained,
    totalMarks,
    grade: calculateGrade(marksObtained, totalMarks),
  }));

  await Mark.insertMany(marksRows);
  console.log(`  ✓ Marks: ${marksRows.length} records`);

  // ── Messages ───────────────────────────────────────────────────────────────
  await Message.insertMany([
    {
      from: teacher1._id,
      to: [students[0]._id, students[1]._id, students[4]._id],
      class: class10A._id,
      subject: 'Mid-term Exam Schedule',
      content: 'Dear students, the mid-term exam for Mathematics will be held on 5th May. Please revise chapters 1–5.',
      priority: 'high',
    },
    {
      from: teacher2._id,
      to: [students[0]._id, students[1]._id, students[4]._id],
      class: class10A._id,
      subject: 'Science Project Submission',
      content: 'Reminder: Science project submissions are due by Friday. Ensure all diagrams are labeled.',
      priority: 'medium',
    },
    {
      from: teacher1._id,
      to: [students[2]._id, students[3]._id],
      class: class10B._id,
      subject: 'English Assignment',
      content: 'Class 10B — please submit your essay on "The Environment" by Monday. Minimum 500 words.',
      priority: 'medium',
    },
  ]);
  console.log('  ✓ Messages: 3 records');

  console.log('\n✅ Database seeded successfully!');
  console.log('\nSample Credentials:');
  console.log('  Admin:   admin@school.com     / admin123');
  console.log('  Teacher: teacher1@school.com  / teacher123  (ID: TCH001)');
  console.log('  Teacher: teacher2@school.com  / teacher123  (ID: TCH002)');
  console.log('  Student: student1@school.com  / student123  (Roll: 10A001)');
  console.log('  Student: student2@school.com  / student123  (Roll: 10A002)');
  console.log('  Student: student3@school.com  / student123  (Roll: 10B001)');
  console.log('  Student: student4@school.com  / student123  (Roll: 10B002)');
  console.log('  Student: student5@school.com  / student123  (Roll: 10A003)');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
