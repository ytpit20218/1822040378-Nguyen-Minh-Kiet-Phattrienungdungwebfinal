const User = require('../models/User');
const Course = require('../models/Course');
const Category = require('../models/Category');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');

// @desc    Get dashboard statistics for Admin
// @route   GET /api/dashboard/admin
// @access  Private (Admin only)
const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTeachers = await User.countDocuments({ role: 'teacher' });
    const totalLockedUsers = await User.countDocuments({ isLocked: true });

    const totalCourses = await Course.countDocuments();
    const publishedCourses = await Course.countDocuments({ status: 'published' });
    const totalCategories = await Category.countDocuments();
    const totalEnrollments = await Enrollment.countDocuments();
    const totalAssignments = await Assignment.countDocuments();
    const totalSubmissions = await Submission.countDocuments();

    // Recent 5 users
    const recentUsers = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(5);

    // Recent 5 courses
    const recentCourses = await Course.find()
      .populate('teacher', 'name email')
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalStudents,
        totalTeachers,
        totalLockedUsers,
        totalCourses,
        publishedCourses,
        totalCategories,
        totalEnrollments,
        totalAssignments,
        totalSubmissions
      },
      recentUsers,
      recentCourses
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dashboard statistics for Teacher
// @route   GET /api/dashboard/teacher
// @access  Private (Teacher)
const getTeacherStats = async (req, res) => {
  try {
    const myCourses = await Course.find({ teacher: req.user._id });
    const courseIds = myCourses.map((c) => c._id);

    const totalCourses = myCourses.length;
    const totalEnrollments = await Enrollment.countDocuments({ course: { $in: courseIds } });
    const totalAssignments = await Assignment.countDocuments({ course: { $in: courseIds } });

    const assignmentIds = (await Assignment.find({ course: { $in: courseIds } }).select('_id')).map(
      (a) => a._id
    );

    const totalSubmissions = await Submission.countDocuments({
      assignment: { $in: assignmentIds }
    });
    const pendingGrading = await Submission.countDocuments({
      assignment: { $in: assignmentIds },
      status: { $in: ['submitted', 'late'] }
    });

    res.status(200).json({
      success: true,
      stats: {
        totalCourses,
        totalEnrollments,
        totalAssignments,
        totalSubmissions,
        pendingGrading
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dashboard statistics for Student
// @route   GET /api/dashboard/student
// @access  Private (Student)
const getStudentStats = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id });
    const totalEnrolled = enrollments.length;
    const completedCourses = enrollments.filter((e) => e.status === 'completed' || e.progress === 100).length;

    const courseIds = enrollments.map((e) => e.course);
    const totalAssignments = await Assignment.countDocuments({ course: { $in: courseIds } });
    const mySubmissions = await Submission.find({ student: req.user._id });
    const totalSubmitted = mySubmissions.length;
    const gradedSubmissions = mySubmissions.filter((s) => s.status === 'graded');

    let averageScore = 0;
    if (gradedSubmissions.length > 0) {
      const sum = gradedSubmissions.reduce((acc, curr) => acc + (curr.score || 0), 0);
      averageScore = Math.round(sum / gradedSubmissions.length);
    }

    res.status(200).json({
      success: true,
      stats: {
        totalEnrolled,
        completedCourses,
        totalAssignments,
        totalSubmitted,
        gradedCount: gradedSubmissions.length,
        averageScore
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAdminStats,
  getTeacherStats,
  getStudentStats
};
