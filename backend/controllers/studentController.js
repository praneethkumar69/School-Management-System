const asyncHandler = require('express-async-handler');
const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');
const Message = require('../models/Message');
const User = require('../models/User');

/**
 * @desc    Get student dashboard summary
 * @route   GET /api/student/dashboard
 * @access  Student
 */
const getDashboard = asyncHandler(async (req, res) => {
  const studentId = req.user._id;

  const [attendanceRecords, marks, messages] = await Promise.all([
    Attendance.find({ student: studentId }),
    Mark.find({ student: studentId }).populate('subject', 'name'),
    Message.find({
      $or: [{ to: studentId }, { to: { $size: 0 } }],
    }).sort({ createdAt: -1 }).limit(5),
  ]);

  const total = attendanceRecords.length;
  const present = attendanceRecords.filter((r) => r.status === 'present').length;
  const absent = attendanceRecords.filter((r) => r.status === 'absent').length;
  const late = attendanceRecords.filter((r) => r.status === 'late').length;

  const avgPercentage =
    marks.length > 0
      ? (
          marks.reduce(
            (acc, m) => acc + (m.marksObtained / m.totalMarks) * 100,
            0
          ) / marks.length
        ).toFixed(1)
      : 0;

  res.json({
    success: true,
    attendance: { total, present, absent, late },
    avgPercentage,
    recentMessages: messages.length,
  });
});

/**
 * @desc    View own attendance records
 * @route   GET /api/student/attendance
 * @access  Student
 */
const getMyAttendance = asyncHandler(async (req, res) => {
  const { subjectId } = req.query;
  const filter = { student: req.user._id };
  if (subjectId) filter.subject = subjectId;

  const records = await Attendance.find(filter)
    .populate('subject', 'name code')
    .populate('markedBy', 'name')
    .sort({ date: -1 });

  // Per-subject summary
  const summary = {};
  records.forEach((r) => {
    const key = r.subject?._id?.toString();
    if (!summary[key]) {
      summary[key] = {
        subject: r.subject,
        total: 0,
        present: 0,
        absent: 0,
        late: 0,
      };
    }
    summary[key].total++;
    summary[key][r.status]++;
  });

  res.json({ success: true, records, summary: Object.values(summary) });
});

/**
 * @desc    View own marks
 * @route   GET /api/student/marks
 * @access  Student
 */
const getMyMarks = asyncHandler(async (req, res) => {
  const marks = await Mark.find({ student: req.user._id })
    .populate('subject', 'name code')
    .populate('markedBy', 'name')
    .sort({ createdAt: -1 });

  // Group by subject
  const grouped = {};
  marks.forEach((m) => {
    const key = m.subject?._id?.toString();
    if (!grouped[key]) {
      grouped[key] = { subject: m.subject, exams: [] };
    }
    grouped[key].exams.push(m);
  });

  res.json({ success: true, marks, grouped: Object.values(grouped) });
});

/**
 * @desc    View messages received
 * @route   GET /api/student/messages
 * @access  Student
 */
const getMyMessages = asyncHandler(async (req, res) => {
  const messages = await Message.find({
    $or: [{ to: req.user._id }, { to: { $size: 0 } }],
  })
    .populate('from', 'name role')
    .sort({ createdAt: -1 });

  // Mark messages as read
  const unreadIds = messages
    .filter(
      (m) => !m.isRead.some((r) => r.user.toString() === req.user._id.toString())
    )
    .map((m) => m._id);

  if (unreadIds.length > 0) {
    await Message.updateMany(
      { _id: { $in: unreadIds } },
      { $push: { isRead: { user: req.user._id } } }
    );
  }

  res.json({ success: true, messages, unreadCount: unreadIds.length });
});

module.exports = { getDashboard, getMyAttendance, getMyMarks, getMyMessages };
