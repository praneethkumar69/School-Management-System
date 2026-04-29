const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Class = require('../models/Class');
const Subject = require('../models/Subject');
const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');

// ─── Dashboard ────────────────────────────────────────────────────────────────

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/admin/stats
 * @access  Admin
 */
const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalStudents,
    totalTeachers,
    totalClasses,
    totalSubjects,
    recentStudents,
    classSizes,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'teacher' }),
    Class.countDocuments(),
    Subject.countDocuments(),
    User.find({ role: 'student' })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('class', 'name section'),
    Class.find().populate('students', '_id').select('name section students'),
  ]);

  const classData = classSizes.map((c) => ({
    name: `${c.name}-${c.section}`,
    students: c.students.length,
  }));

  res.json({
    success: true,
    stats: { totalStudents, totalTeachers, totalClasses, totalSubjects },
    recentStudents,
    classData,
  });
});

// ─── Students ─────────────────────────────────────────────────────────────────

/**
 * Auto-generates a roll number for a given class.
 * Format: {ClassName}{Section}{Sequence} e.g. 10A001, 10A002
 * Finds the current max sequence for the prefix and increments it.
 */
const generateRollNumber = async (classId) => {
  const cls = await Class.findById(classId).select('name section');
  if (!cls) return null;

  const prefix = `${cls.name}${cls.section}`;

  // Find all students whose rollNumber starts with this prefix
  const existing = await User.find({
    rollNumber: { $regex: `^${prefix}\\d+$` },
  }).select('rollNumber');

  // Get the highest sequence number used so far
  let maxSeq = 0;
  existing.forEach((s) => {
    const seq = parseInt(s.rollNumber.slice(prefix.length), 10);
    if (!isNaN(seq) && seq > maxSeq) maxSeq = seq;
  });

  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
};

/**
 * @desc    Get all students
 * @route   GET /api/admin/students
 */
const getStudents = asyncHandler(async (req, res) => {
  const students = await User.find({ role: 'student' })
    .populate('class', 'name section')
    .select('-password')
    .sort({ createdAt: -1 });
  res.json({ success: true, count: students.length, students });
});

/**
 * @desc    Create a new student
 * @route   POST /api/admin/students
 */
const createStudent = asyncHandler(async (req, res) => {
  const { name, email, password, classId, phone, gender } = req.body;

  // Check duplicate email
  const exists = await User.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('Email already registered');
  }

  // Auto-generate roll number from the assigned class
  let assignedRollNumber = null;
  if (classId) {
    assignedRollNumber = await generateRollNumber(classId);
  }

  const student = await User.create({
    name,
    email,
    password,
    role: 'student',
    rollNumber: assignedRollNumber,
    class: classId,
    phone,
    gender,
  });

  // Add student to class roster
  if (classId) {
    await Class.findByIdAndUpdate(classId, {
      $addToSet: { students: student._id },
    });
  }

  res.status(201).json({ success: true, student });
});

/**
 * @desc    Update a student
 * @route   PUT /api/admin/students/:id
 */
const updateStudent = asyncHandler(async (req, res) => {
  const student = await User.findById(req.params.id);
  if (!student || student.role !== 'student') {
    res.status(404);
    throw new Error('Student not found');
  }

  const { name, email, classId, phone, gender, isActive } = req.body;

  // Handle class change — regenerate roll number for the new class
  if (classId && classId !== student.class?.toString()) {
    // Remove from old class
    if (student.class) {
      await Class.findByIdAndUpdate(student.class, {
        $pull: { students: student._id },
      });
    }
    // Add to new class
    await Class.findByIdAndUpdate(classId, {
      $addToSet: { students: student._id },
    });
    student.class = classId;
    // Generate a new roll number based on the new class
    student.rollNumber = await generateRollNumber(classId);
  }

  student.name = name || student.name;
  student.email = email || student.email;
  student.phone = phone || student.phone;
  student.gender = gender || student.gender;
  if (isActive !== undefined) student.isActive = isActive;

  const updated = await student.save();
  res.json({ success: true, student: updated });
});

/**
 * @desc    Delete a student
 * @route   DELETE /api/admin/students/:id
 */
const deleteStudent = asyncHandler(async (req, res) => {
  const student = await User.findById(req.params.id);
  if (!student || student.role !== 'student') {
    res.status(404);
    throw new Error('Student not found');
  }

  // Remove from class
  if (student.class) {
    await Class.findByIdAndUpdate(student.class, {
      $pull: { students: student._id },
    });
  }

  await student.deleteOne();
  res.json({ success: true, message: 'Student deleted' });
});

// ─── Teachers ─────────────────────────────────────────────────────────────────

/**
 * Auto-generates a Teacher ID.
 * Format: TCH001, TCH002, TCH003 ...
 * Finds the current highest sequence and increments it.
 */
const generateTeacherId = async () => {
  const prefix = 'TCH';

  // Find all teachers whose teacherId matches the pattern TCH + digits
  const existing = await User.find({
    teacherId: { $regex: `^${prefix}\\d+$` },
  }).select('teacherId');

  // Get the highest sequence used so far
  let maxSeq = 0;
  existing.forEach((t) => {
    const seq = parseInt(t.teacherId.slice(prefix.length), 10);
    if (!isNaN(seq) && seq > maxSeq) maxSeq = seq;
  });

  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
};

/**
 * @desc    Get all teachers
 * @route   GET /api/admin/teachers
 */
const getTeachers = asyncHandler(async (req, res) => {
  const teachers = await User.find({ role: 'teacher' })
    .populate('subjects', 'name code')
    .select('-password')
    .sort({ createdAt: -1 });
  res.json({ success: true, count: teachers.length, teachers });
});

/**
 * @desc    Create a new teacher
 * @route   POST /api/admin/teachers
 */
const createTeacher = asyncHandler(async (req, res) => {
  const { name, email, password, phone, gender, subjects } = req.body;

  const exists = await User.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('Email already registered');
  }

  // Auto-generate teacher ID
  const assignedTeacherId = await generateTeacherId();

  const teacher = await User.create({
    name,
    email,
    password,
    role: 'teacher',
    teacherId: assignedTeacherId,
    phone,
    gender,
    subjects: subjects || [],
  });

  res.status(201).json({ success: true, teacher });
});

/**
 * @desc    Update a teacher
 * @route   PUT /api/admin/teachers/:id
 */
const updateTeacher = asyncHandler(async (req, res) => {
  const teacher = await User.findById(req.params.id);
  if (!teacher || teacher.role !== 'teacher') {
    res.status(404);
    throw new Error('Teacher not found');
  }

  const { name, email, phone, gender, subjects, isActive } = req.body;

  teacher.name = name || teacher.name;
  teacher.email = email || teacher.email;
  teacher.phone = phone || teacher.phone;
  teacher.gender = gender || teacher.gender;
  if (subjects) teacher.subjects = subjects;
  if (isActive !== undefined) teacher.isActive = isActive;

  const updated = await teacher.save();
  res.json({ success: true, teacher: updated });
});

/**
 * @desc    Delete a teacher
 * @route   DELETE /api/admin/teachers/:id
 */
const deleteTeacher = asyncHandler(async (req, res) => {
  const teacher = await User.findById(req.params.id);
  if (!teacher || teacher.role !== 'teacher') {
    res.status(404);
    throw new Error('Teacher not found');
  }

  await teacher.deleteOne();
  res.json({ success: true, message: 'Teacher deleted' });
});

// ─── Classes ──────────────────────────────────────────────────────────────────

const getClasses = asyncHandler(async (req, res) => {
  const classes = await Class.find()
    .populate('classTeacher', 'name email')
    .populate('students', 'name rollNumber')
    .populate('subjects', 'name code');
  res.json({ success: true, classes });
});

const createClass = asyncHandler(async (req, res) => {
  const { name, section, classTeacher } = req.body;
  const cls = await Class.create({ name, section, classTeacher });
  res.status(201).json({ success: true, class: cls });
});

const updateClass = asyncHandler(async (req, res) => {
  const cls = await Class.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!cls) {
    res.status(404);
    throw new Error('Class not found');
  }
  res.json({ success: true, class: cls });
});

const deleteClass = asyncHandler(async (req, res) => {
  const cls = await Class.findById(req.params.id);
  if (!cls) {
    res.status(404);
    throw new Error('Class not found');
  }
  await cls.deleteOne();
  res.json({ success: true, message: 'Class deleted' });
});

// ─── Subjects ─────────────────────────────────────────────────────────────────

const getSubjects = asyncHandler(async (req, res) => {
  const subjects = await Subject.find()
    .populate('class', 'name section')
    .populate('teacher', 'name email');
  res.json({ success: true, subjects });
});

const createSubject = asyncHandler(async (req, res) => {
  const { name, code, classId, teacherId, description } = req.body;
  const subject = await Subject.create({
    name,
    code,
    class: classId,
    teacher: teacherId,
    description,
  });

  // Add subject to class
  if (classId) {
    await Class.findByIdAndUpdate(classId, {
      $addToSet: { subjects: subject._id },
    });
  }
  // Add subject to teacher
  if (teacherId) {
    await User.findByIdAndUpdate(teacherId, {
      $addToSet: { subjects: subject._id },
    });
  }

  res.status(201).json({ success: true, subject });
});

const updateSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!subject) {
    res.status(404);
    throw new Error('Subject not found');
  }
  res.json({ success: true, subject });
});

const deleteSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.findById(req.params.id);
  if (!subject) {
    res.status(404);
    throw new Error('Subject not found');
  }
  await subject.deleteOne();
  res.json({ success: true, message: 'Subject deleted' });
});

// ─── Marks (Admin View) ───────────────────────────────────────────────────────

/**
 * @desc    Get all marks with optional filters
 * @route   GET /api/admin/marks?studentId=&subjectId=&examType=
 * @access  Admin
 */
const getAllMarks = asyncHandler(async (req, res) => {
  const { studentId, subjectId, examType } = req.query;
  const filter = {};
  if (studentId) filter.student = studentId;
  if (subjectId) filter.subject = subjectId;
  if (examType) filter.examType = examType;

  const marks = await Mark.find(filter)
    .populate('student', 'name rollNumber')
    .populate('subject', 'name code')
    .populate('markedBy', 'name')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: marks.length, marks });
});

module.exports = {
  getDashboardStats,
  getStudents, createStudent, updateStudent, deleteStudent,
  getTeachers, createTeacher, updateTeacher, deleteTeacher,
  getClasses, createClass, updateClass, deleteClass,
  getSubjects, createSubject, updateSubject, deleteSubject,
  getAllMarks,
};
