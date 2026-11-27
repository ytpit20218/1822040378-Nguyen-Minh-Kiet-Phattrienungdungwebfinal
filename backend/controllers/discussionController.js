const Discussion = require('../models/Discussion');

// @desc    Get discussions for a course (optionally filtered by materialId)
// @route   GET /api/discussions/course/:courseId
// @access  Private
const getCourseDiscussions = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { materialId } = req.query;

    const filter = { course: courseId };
    if (materialId) {
      filter.materialId = materialId;
    }

    const discussions = await Discussion.find(filter)
      .populate('author', 'name role avatar')
      .populate('replies.author', 'name role avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      discussions
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new discussion post
// @route   POST /api/discussions
// @access  Private
const createDiscussion = async (req, res, next) => {
  try {
    const { courseId, materialId, content } = req.body;

    if (!courseId || !content || !content.trim()) {
      res.status(400);
      throw new Error('Vui lòng nhập nội dung câu hỏi hoặc thảo luận');
    }

    const discussion = await Discussion.create({
      course: courseId,
      materialId: materialId || 'general',
      author: req.user._id,
      content: content.trim()
    });

    const populated = await Discussion.findById(discussion._id)
      .populate('author', 'name role avatar')
      .populate('replies.author', 'name role avatar');

    res.status(201).json({
      success: true,
      message: 'Đã đăng câu hỏi thảo luận',
      discussion: populated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reply to a discussion post
// @route   POST /api/discussions/:id/reply
// @access  Private
const replyToDiscussion = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      res.status(400);
      throw new Error('Vui lòng nhập nội dung phản hồi');
    }

    const discussion = await Discussion.findById(req.params.id);
    if (!discussion) {
      res.status(404);
      throw new Error('Không tìm thấy chủ đề thảo luận');
    }

    discussion.replies.push({
      author: req.user._id,
      content: content.trim(),
      createdAt: new Date()
    });

    await discussion.save();

    const populated = await Discussion.findById(discussion._id)
      .populate('author', 'name role avatar')
      .populate('replies.author', 'name role avatar');

    res.status(201).json({
      success: true,
      message: 'Đã gửi phản hồi',
      discussion: populated
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a discussion post
// @route   DELETE /api/discussions/:id
// @access  Private (Author / Teacher / Admin)
const deleteDiscussion = async (req, res, next) => {
  try {
    const discussion = await Discussion.findById(req.params.id);
    if (!discussion) {
      res.status(404);
      throw new Error('Không tìm thấy bài thảo luận');
    }

    const isOwner = discussion.author.toString() === req.user._id.toString();
    const isStaff = req.user.role === 'teacher' || req.user.role === 'admin';

    if (!isOwner && !isStaff) {
      res.status(403);
      throw new Error('Bạn không có quyền xóa thảo luận này');
    }

    await discussion.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Đã xóa bài thảo luận'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCourseDiscussions,
  createDiscussion,
  replyToDiscussion,
  deleteDiscussion
};
