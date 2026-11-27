const express = require('express');
const router = express.Router();
const {
  getCourseDiscussions,
  createDiscussion,
  replyToDiscussion,
  deleteDiscussion
} = require('../controllers/discussionController');
const { protect } = require('../middleware/authMiddleware');

router.get('/course/:courseId', protect, getCourseDiscussions);
router.post('/', protect, createDiscussion);
router.post('/:id/reply', protect, replyToDiscussion);
router.delete('/:id', protect, deleteDiscussion);

module.exports = router;
