const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getDashboard,
  getMyAttendance,
  getMyMarks,
  getMyMessages,
} = require('../controllers/studentController');

router.use(protect, authorize('student', 'admin'));

router.get('/dashboard', getDashboard);
router.get('/attendance', getMyAttendance);
router.get('/marks', getMyMarks);
router.get('/messages', getMyMessages);

module.exports = router;
