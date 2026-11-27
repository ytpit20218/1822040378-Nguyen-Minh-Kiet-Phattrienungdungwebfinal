const express = require('express');
const router = express.Router();
const {
  enrollCourse,
  getMyEnrollments,
  getCourseEnrollmentStatus,
  updateProgress,
  getCourseStudents
} = require('../controllers/enrollmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/:courseId', protect, authorize('student'), enrollCourse);
router.get('/my-courses', protect, authorize('student'), getMyEnrollments);
router.get('/status/:courseId', protect, getCourseEnrollmentStatus);
router.put('/:courseId/progress', protect, authorize('student'), updateProgress);
router.get('/course/:courseId/students', protect, authorize('teacher', 'admin'), getCourseStudents);

module.exports = router;
