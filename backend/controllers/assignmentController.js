const Assignment = require('../models/Assignment');
const Course = require('../models/Course');
const Submission = require('../models/Submission');

// @desc    Create new assignment
// @route   POST /api/assignments
// @access  Private (Teacher, Admin)
const createAssignment = async (req, res) => {
  try {
    const { courseId, title, description, dueDate, maxScore, attachmentUrl } = req.body;

    if (!courseId || !title || !description || !dueDate) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp đầy đủ thông tin bài tập (Khóa học, Tiêu đề, Yêu cầu, Hạn nộp)'
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Khóa học không tồn tại' });
    }

    if (req.user.role === 'teacher' && course.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền tạo bài tập cho khóa học này' });
    }

    const assignment = await Assignment.create({
      course: courseId,
      teacher: req.user._id,
      title,
      description,
      dueDate: new Date(dueDate),
      maxScore: Number(maxScore) || 100,
      attachmentUrl: attachmentUrl || ''
    });

    res.status(201).json({
      success: true,
      message: 'Tạo bài tập mới thành công',
      assignment
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get assignments for a course
// @route   GET /api/assignments/course/:courseId
// @access  Private (Enrolled students, Teachers, Admin)
const getCourseAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find({ course: req.params.courseId })
      .populate('teacher', 'name email avatar')
      .sort({ dueDate: 1 });

    // If current user is student, attach their submission status to each assignment
    if (req.user.role === 'student') {
      const assignmentsWithSubmission = await Promise.all(
        assignments.map(async (assign) => {
          const submission = await Submission.findOne({
            assignment: assign._id,
            student: req.user._id
          });
          return {
            ...assign.toObject(),
            userSubmission: submission || null
          };
        })
      );
      return res.status(200).json({
        success: true,
        count: assignmentsWithSubmission.length,
        assignments: assignmentsWithSubmission
      });
    }

    // If teacher, count submissions per assignment
    const assignmentsWithStats = await Promise.all(
      assignments.map(async (assign) => {
        const totalSubmissions = await Submission.countDocuments({ assignment: assign._id });
        const gradedSubmissions = await Submission.countDocuments({
          assignment: assign._id,
          status: 'graded'
        });
        return {
          ...assign.toObject(),
          totalSubmissions,
          gradedSubmissions
        };
      })
    );

    res.status(200).json({
      success: true,
      count: assignmentsWithStats.length,
      assignments: assignmentsWithStats
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single assignment by ID
// @route   GET /api/assignments/:id
// @access  Private
const getAssignmentById = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('course', 'title teacher')
      .populate('teacher', 'name email avatar');

    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy bài tập' });
    }

    let userSubmission = null;
    if (req.user.role === 'student') {
      userSubmission = await Submission.findOne({
        assignment: assignment._id,
        student: req.user._id
      });
    }

    res.status(200).json({
      success: true,
      assignment,
      userSubmission
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update assignment
// @route   PUT /api/assignments/:id
// @access  Private (Teacher owner, Admin)
const updateAssignment = async (req, res) => {
  try {
    let assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy bài tập' });
    }

    if (req.user.role === 'teacher' && assignment.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền chỉnh sửa bài tập này' });
    }

    const { title, description, dueDate, maxScore, attachmentUrl } = req.body;
    if (title) assignment.title = title;
    if (description) assignment.description = description;
    if (dueDate) assignment.dueDate = new Date(dueDate);
    if (maxScore) assignment.maxScore = Number(maxScore);
    if (attachmentUrl !== undefined) assignment.attachmentUrl = attachmentUrl;

    await assignment.save();

    res.status(200).json({
      success: true,
      message: 'Cập nhật bài tập thành công',
      assignment
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete assignment
// @route   DELETE /api/assignments/:id
// @access  Private (Teacher owner, Admin)
const deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy bài tập' });
    }

    if (req.user.role === 'teacher' && assignment.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền xóa bài tập này' });
    }

    await Submission.deleteMany({ assignment: assignment._id });
    await assignment.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Đã xóa bài tập thành công'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createAssignment,
  getCourseAssignments,
  getAssignmentById,
  updateAssignment,
  deleteAssignment
};
