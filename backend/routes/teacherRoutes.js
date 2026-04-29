const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getDashboard,
  getMyClasses,
  getMyStudents,
  markAttendance,
  getAttendanceByTeacher,
  addMarks,
  getMarksByTeacher,
  sendMessage,
  getSentMessages,
} = require('../controllers/teacherController');

router.use(protect, authorize('teacher', 'admin'));

router.get('/dashboard', getDashboard);
router.get('/classes', getMyClasses);
router.get('/students', getMyStudents);

router.route('/attendance')
  .get(getAttendanceByTeacher)
  .post(markAttendance);

router.route('/marks')
  .get(getMarksByTeacher)
  .post(addMarks);

router.route('/messages')
  .get(getSentMessages)
  .post(sendMessage);

module.exports = router;
