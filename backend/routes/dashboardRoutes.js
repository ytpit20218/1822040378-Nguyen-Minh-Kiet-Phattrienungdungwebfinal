const express = require('express');
const router = express.Router();
const {
  getAdminStats,
  getTeacherStats,
  getStudentStats
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/admin', protect, authorize('admin'), getAdminStats);
router.get('/teacher', protect, authorize('teacher', 'admin'), getTeacherStats);
router.get('/student', protect, authorize('student'), getStudentStats);

module.exports = router;
