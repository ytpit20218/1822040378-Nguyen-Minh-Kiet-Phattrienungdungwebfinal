const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// @desc    Submit assignment (Text or File)
// @route   POST /api/submissions/:assignmentId
// @access  Private (Student)
const submitAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { submissionText, fileUrl, fileName } = req.body;

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy bài tập' });
    }

    // Check if student is enrolled in this course
    const enrollment = await Enrollment.findOne({
      course: assignment.course,
      student: req.user._id
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: 'Bạn phải ghi danh vào khóa học trước khi nộp bài tập'
      });
    }

    if (!submissionText && !fileUrl && !req.file) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp nội dung trả lời hoặc tải lên tệp nộp bài'
      });
    }

    let finalFileUrl = fileUrl || '';
    let finalFileName = fileName || '';
    if (req.file) {
      finalFileUrl = `/uploads/${req.file.filename}`;
      finalFileName = req.file.originalname;
    }

    const isLate = new Date() > new Date(assignment.dueDate);

    // Check if existing submission to update or create new
    let submission = await Submission.findOne({
      assignment: assignmentId,
      student: req.user._id
    });

    if (submission) {
      // If already graded, prevent resubmission unless teacher allows
      if (submission.status === 'graded') {
        return res.status(400).json({
          success: false,
          message: 'Bài tập của bạn đã được giảng viên chấm điểm, không thể nộp lại'
        });
      }

      submission.submissionText = submissionText !== undefined ? submissionText : submission.submissionText;
      if (finalFileUrl) {
        submission.fileUrl = finalFileUrl;
        submission.fileName = finalFileName;
      }
      submission.submittedAt = new Date();
      submission.status = isLate ? 'late' : 'submitted';

      await submission.save();

      return res.status(200).json({
        success: true,
        message: isLate ? 'Nộp lại bài tập thành công (Nộp muộn)' : 'Cập nhật bài nộp thành công',
        submission
      });
    }

    submission = await Submission.create({
      assignment: assignmentId,
      course: assignment.course,
      student: req.user._id,
      submissionText: submissionText || '',
      fileUrl: finalFileUrl,
      fileName: finalFileName,
      submittedAt: new Date(),
      status: isLate ? 'late' : 'submitted'
    });

    res.status(201).json({
      success: true,
      message: isLate ? 'Nộp bài tập thành công (Nộp muộn)' : 'Nộp bài tập thành công',
      submission
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all submissions for an assignment
// @route   GET /api/submissions/assignment/:assignmentId
// @access  Private (Teacher owner, Admin)
const getAssignmentSubmissions = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.assignmentId);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy bài tập' });
    }

    if (req.user.role === 'teacher' && assignment.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền xem bài nộp của lớp khác' });
    }

    const submissions = await Submission.find({ assignment: req.params.assignmentId })
      .populate('student', 'name email avatar')
      .populate('gradedBy', 'name email')
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      assignment,
      submissions
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get student's own submission for an assignment
// @route   GET /api/submissions/my-submission/:assignmentId
// @access  Private (Student)
const getMySubmission = async (req, res) => {
  try {
    const submission = await Submission.findOne({
      assignment: req.params.assignmentId,
      student: req.user._id
    })
      .populate('assignment', 'title dueDate maxScore')
      .populate('gradedBy', 'name email');

    res.status(200).json({
      success: true,
      submission: submission || null
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Grade a submission
// @route   PUT /api/submissions/:id/grade
// @access  Private (Teacher owner, Admin)
const gradeSubmission = async (req, res) => {
  try {
    const { score, feedback } = req.body;

    if (score === undefined || score === null) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập điểm số' });
    }

    const submission = await Submission.findById(req.params.id)
      .populate('assignment', 'title maxScore teacher');

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy bài nộp' });
    }

    if (
      req.user.role === 'teacher' &&
      submission.assignment.teacher.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền chấm bài nộp này' });
    }

    const maxScore = submission.assignment.maxScore || 100;
    const numericScore = Number(score);

    if (numericScore < 0 || numericScore > maxScore) {
      return res.status(400).json({
        success: false,
        message: `Điểm số phải nằm trong khoảng từ 0 đến ${maxScore}`
      });
    }

    submission.score = numericScore;
    submission.feedback = feedback || '';
    submission.status = 'graded';
    submission.gradedBy = req.user._id;
    submission.gradedAt = new Date();

    await submission.save();

    const populated = await Submission.findById(submission._id)
      .populate('student', 'name email avatar')
      .populate('gradedBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Chấm điểm và lưu nhận xét thành công',
      submission: populated
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  submitAssignment,
  getAssignmentSubmissions,
  getMySubmission,
  gradeSubmission
};
