const asyncHandler = require('express-async-handler');
const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');
const Message = require('../models/Message');
const User = require('../models/User');
const Subject = require('../models/Subject');
const Class = require('../models/Class');

/**
 * @desc    Get teacher dashboard data
 * @route   GET /api/teacher/dashboard
 * @access  Teacher
 */
const getDashboard = asyncHandler(async (req, res) => {
  const teacher = await User.findById(req.user._id).populate('subjects');
  const subjects = teacher.subjects || [];
  const subjectIds = subjects.map((s) => s._id);

  // Count total students across teacher's subjects
  const classes = await Class.find({ subjects: { $in: subjectIds } }).populate(
    'students',
    '_id'
  );
  const studentSet = new Set();
  classes.forEach((c) => c.students.forEach((s) => studentSet.add(s._id.toString())));

  const totalAttendance = await Attendance.countDocuments({
    markedBy: req.user._id,
  });

  res.json({
    success: true,
    subjects: subjects.length,
    totalStudents: studentSet.size,
    totalAttendanceMarked: totalAttendance,
    subjectList: subjects,
  });
});

/**
 * @desc    Get classes relevant to this teacher (contain teacher's subjects)
 * @route   GET /api/teacher/classes
 * @access  Teacher
 */
const getMyClasses = asyncHandler(async (req, res) => {
  const teacher = await User.findById(req.user._id).populate('subjects');
  const subjectIds = teacher.subjects.map((s) => s._id);

  const classes = await Class.find({ subjects: { $in: subjectIds } })
    .populate('students', 'name email rollNumber')
    .populate('subjects', 'name code');

  res.json({ success: true, classes });
});

/**
 * @desc    Get students in teacher's classes, optionally filtered by classId
 * @route   GET /api/teacher/students?classId=xxx
 * @access  Teacher
 */
const getMyStudents = asyncHandler(async (req, res) => {
  const { classId } = req.query;
  const teacher = await User.findById(req.user._id).populate('subjects');
  const subjectIds = teacher.subjects.map((s) => s._id);

  // Find which classes this teacher is involved with
  const classFilter = { subjects: { $in: subjectIds } };
  if (classId) classFilter._id = classId;

  const relevantClasses = await Class.find(classFilter).select('_id students');

  // Collect unique student IDs across all relevant classes
  const studentIds = [...new Set(
    relevantClasses.flatMap((c) => c.students.map((id) => id.toString()))
  )];

  // Fetch full student documents
  const students = await User.find({ _id: { $in: studentIds }, role: 'student' })
    .populate('class', 'name section')
    .select('-password')
    .sort({ rollNumber: 1 });

  res.json({ success: true, students });
});


/**
 * @desc    Mark attendance for a class/subject
 * @route   POST /api/teacher/attendance
 * @access  Teacher
 */
const markAttendance = asyncHandler(async (req, res) => {
  const { subjectId, classId, date, records } = req.body;
  // records = [{ studentId, status }]

  if (!records || records.length === 0) {
    res.status(400);
    throw new Error('No attendance records provided');
  }

  const attendanceDate = new Date(date);

  const ops = records.map((r) => ({
    updateOne: {
      filter: { student: r.studentId, subject: subjectId, date: attendanceDate },
      update: {
        $set: {
          student: r.studentId,
          subject: subjectId,
          class: classId,
          markedBy: req.user._id,
          date: attendanceDate,
          status: r.status,
        },
      },
      upsert: true,
    },
  }));

  const result = await Attendance.bulkWrite(ops);
  res.json({ success: true, message: 'Attendance saved', result });
});

/**
 * @desc    Get attendance records teacher has marked
 * @route   GET /api/teacher/attendance
 * @access  Teacher
 */
const getAttendanceByTeacher = asyncHandler(async (req, res) => {
  const { subjectId, date } = req.query;
  const filter = { markedBy: req.user._id };
  if (subjectId) filter.subject = subjectId;
  if (date) filter.date = new Date(date);

  const records = await Attendance.find(filter)
    .populate('student', 'name rollNumber')
    .populate('subject', 'name code')
    .sort({ date: -1 });

  res.json({ success: true, records });
});

/**
 * @desc    Add or update marks for a student
 * @route   POST /api/teacher/marks
 * @access  Teacher
 */
const addMarks = asyncHandler(async (req, res) => {
  const { studentId, subjectId, examType, marksObtained, totalMarks, remarks } =
    req.body;

  // Upsert mark record
  const mark = await Mark.findOneAndUpdate(
    { student: studentId, subject: subjectId, examType },
    {
      student: studentId,
      subject: subjectId,
      markedBy: req.user._id,
      examType,
      marksObtained,
      totalMarks,
      remarks,
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  // Re-run pre-save hook manually since findOneAndUpdate skips it
  const percentage = (marksObtained / totalMarks) * 100;
  let grade;
  if (percentage >= 95) grade = 'A+';
  else if (percentage >= 85) grade = 'A';
  else if (percentage >= 75) grade = 'B+';
  else if (percentage >= 65) grade = 'B';
  else if (percentage >= 55) grade = 'C+';
  else if (percentage >= 45) grade = 'C';
  else if (percentage >= 35) grade = 'D';
  else grade = 'F';

  mark.grade = grade;
  await mark.save();

  res.status(201).json({ success: true, mark });
});

/**
 * @desc    Get marks for teacher's subjects
 * @route   GET /api/teacher/marks
 * @access  Teacher
 */
const getMarksByTeacher = asyncHandler(async (req, res) => {
  const { subjectId } = req.query;
  const filter = { markedBy: req.user._id };
  if (subjectId) filter.subject = subjectId;

  const marks = await Mark.find(filter)
    .populate('student', 'name rollNumber')
    .populate('subject', 'name code')
    .sort({ createdAt: -1 });

  res.json({ success: true, marks });
});

/**
 * @desc    Send announcement/message to students
 * @route   POST /api/teacher/messages
 * @access  Teacher
 */
const sendMessage = asyncHandler(async (req, res) => {
  const { subject, content, toStudents, classId, priority } = req.body;

  const message = await Message.create({
    from: req.user._id,
    to: toStudents || [],
    class: classId,
    subject,
    content,
    priority: priority || 'medium',
  });

  res.status(201).json({ success: true, message });
});

/**
 * @desc    Get messages sent by teacher
 * @route   GET /api/teacher/messages
 * @access  Teacher
 */
const getSentMessages = asyncHandler(async (req, res) => {
  const messages = await Message.find({ from: req.user._id })
    .populate('to', 'name email')
    .populate('class', 'name section')
    .sort({ createdAt: -1 });

  res.json({ success: true, messages });
});

module.exports = {
  getDashboard,
  getMyClasses,
  getMyStudents,
  markAttendance,
  getAttendanceByTeacher,
  addMarks,
  getMarksByTeacher,
  sendMessage,
  getSentMessages,
};
