const express = require('express');
const router = express.Router();
const {
  getCourseQuizzes,
  createQuiz,
  submitQuizAttempt,
  getQuizAttempts,
  deleteQuiz
} = require('../controllers/quizController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/course/:courseId', protect, getCourseQuizzes);
router.post('/', protect, authorize('teacher', 'admin'), createQuiz);
router.post('/:id/submit', protect, authorize('student'), submitQuizAttempt);
router.get('/:id/attempts', protect, authorize('teacher', 'admin'), getQuizAttempts);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteQuiz);

module.exports = router;
