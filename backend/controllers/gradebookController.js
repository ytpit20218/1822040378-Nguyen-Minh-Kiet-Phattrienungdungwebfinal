const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');

// @desc    Get full course gradebook matrix (students x assignments + quizzes)
// @route   GET /api/gradebook/course/:courseId
// @access  Private (Teacher/Admin)
const getCourseGradebook = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId).select('title teacher');

    if (!course) {
      res.status(404);
      throw new Error('Không tìm thấy khóa học');
    }

    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Bạn không có quyền xem bảng điểm của khóa học này');
    }

    const [enrollments, assignments, submissions, quizzes, quizAttempts] = await Promise.all([
      Enrollment.find({ course: courseId }).populate('student', 'name email avatar').sort({ enrolledAt: 1 }).lean(),
      Assignment.find({ course: courseId }).select('title maxScore dueDate').sort({ createdAt: 1 }).lean(),
      Submission.find({ course: courseId }).lean(),
      Quiz.find({ course: courseId }).select('title timeLimitMinutes').sort({ createdAt: 1 }).lean(),
      QuizAttempt.find({ course: courseId }).sort({ score: -1 }).lean()
    ]);

    const rows = enrollments
      .filter((enr) => enr.student)
      .map((enr) => {
        const studentId = enr.student._id.toString();

        const assignmentScores = assignments.map((a) => {
          const sub = submissions.find(
            (s) => s.assignment.toString() === a._id.toString() && s.student.toString() === studentId
          );
          if (!sub) return { assignmentId: a._id, status: 'missing', score: null };
          return {
            assignmentId: a._id,
            status: sub.status,
            score: sub.status === 'graded' ? sub.score : null
          };
        });

        const quizScores = quizzes.map((q) => {
          const attempt = quizAttempts.find(
            (att) => att.quiz.toString() === q._id.toString() && att.student.toString() === studentId
          );
          if (!attempt) return { quizId: q._id, status: 'missing', score: null };
          return {
            quizId: q._id,
            status: 'completed',
            score: attempt.score
          };
        });

        const numericScores = [
          ...assignmentScores.map((a) => a.score),
          ...quizScores.map((q) => q.score)
        ].filter((val) => typeof val === 'number');

        const averageScore =
          numericScores.length > 0
            ? Math.round((numericScores.reduce((acc, cur) => acc + cur, 0) / numericScores.length) * 10) / 10
            : null;

        return {
          student: enr.student,
          enrolledAt: enr.enrolledAt,
          progress: enr.progress || 0,
          assignmentScores,
          quizScores,
          averageScore
        };
      });

    res.status(200).json({
      success: true,
      courseTitle: course.title,
      assignments,
      quizzes,
      rows
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCourseGradebook };
