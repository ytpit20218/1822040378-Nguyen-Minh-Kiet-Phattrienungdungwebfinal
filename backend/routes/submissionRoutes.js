const express = require('express');
const router = express.Router();
const {
  submitAssignment,
  getAssignmentSubmissions,
  getMySubmission,
  gradeSubmission
} = require('../controllers/submissionController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/:assignmentId', protect, authorize('student'), upload.single('file'), submitAssignment);
router.get('/assignment/:assignmentId', protect, authorize('teacher', 'admin'), getAssignmentSubmissions);
router.get('/my-submission/:assignmentId', protect, authorize('student'), getMySubmission);
router.put('/:id/grade', protect, authorize('teacher', 'admin'), gradeSubmission);

module.exports = router;
