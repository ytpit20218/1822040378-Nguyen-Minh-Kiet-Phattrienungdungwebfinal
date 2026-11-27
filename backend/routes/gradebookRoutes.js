const express = require('express');
const router = express.Router();
const { getCourseGradebook } = require('../controllers/gradebookController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/course/:courseId', protect, authorize('teacher', 'admin'), getCourseGradebook);

module.exports = router;
