const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getDashboardStats,
  getStudents, createStudent, updateStudent, deleteStudent,
  getTeachers, createTeacher, updateTeacher, deleteTeacher,
  getClasses, createClass, updateClass, deleteClass,
  getSubjects, createSubject, updateSubject, deleteSubject,
  getAllMarks,
} = require('../controllers/adminController');

// All admin routes require authentication + admin role
router.use(protect, authorize('admin'));

// Dashboard
router.get('/stats', getDashboardStats);

// Students
router.route('/students')
  .get(getStudents)
  .post(createStudent);
router.route('/students/:id')
  .put(updateStudent)
  .delete(deleteStudent);

// Teachers
router.route('/teachers')
  .get(getTeachers)
  .post(createTeacher);
router.route('/teachers/:id')
  .put(updateTeacher)
  .delete(deleteTeacher);

// Classes
router.route('/classes')
  .get(getClasses)
  .post(createClass);
router.route('/classes/:id')
  .put(updateClass)
  .delete(deleteClass);

// Subjects
router.route('/subjects')
  .get(getSubjects)
  .post(createSubject);
router.route('/subjects/:id')
  .put(updateSubject)
  .delete(deleteSubject);

// Marks (view-only)
router.get('/marks', getAllMarks);

module.exports = router;
