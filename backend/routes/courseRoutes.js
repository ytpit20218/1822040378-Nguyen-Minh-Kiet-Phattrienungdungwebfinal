const express = require('express');
const router = express.Router();
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getTeacherCourses,
  addMaterial,
  updateMaterial,
  deleteMaterial
} = require('../controllers/courseController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
  .get(getAllCourses)
  .post(protect, authorize('teacher', 'admin'), createCourse);

router.get('/teacher/my-courses', protect, authorize('teacher', 'admin'), getTeacherCourses);

router.route('/:id')
  .get(getCourseById)
  .put(protect, authorize('teacher', 'admin'), updateCourse)
  .delete(protect, authorize('teacher', 'admin'), deleteCourse);

// Materials sub-routes
router.post('/:id/materials', protect, authorize('teacher', 'admin'), addMaterial);
router.put('/:id/materials/:materialId', protect, authorize('teacher', 'admin'), updateMaterial);
router.delete('/:id/materials/:materialId', protect, authorize('teacher', 'admin'), deleteMaterial);

module.exports = router;
