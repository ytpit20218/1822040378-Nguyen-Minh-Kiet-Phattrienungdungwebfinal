const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

// @desc    Enroll in a course
// @route   POST /api/enrollments/:courseId
// @access  Private (Student)
const enrollCourse = async (req, res) => {
  try {
    const courseId = req.params.courseId;
    const studentId = req.user._id;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Khóa học không tồn tại' });
    }

    if (course.status !== 'published') {
      return res.status(400).json({ success: false, message: 'Khóa học hiện chưa được mở để ghi danh' });
    }

    // Check if already enrolled
    const existing = await Enrollment.findOne({ student: studentId, course: courseId });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Bạn đã ghi danh vào khóa học này rồi',
        enrollment: existing
      });
    }

    const enrollment = await Enrollment.create({
      student: studentId,
      course: courseId,
      progress: 0,
      completedMaterials: [],
      status: 'active'
    });

    // Increment course enrolledCount
    course.enrolledCount = (course.enrolledCount || 0) + 1;
    await course.save();

    res.status(201).json({
      success: true,
      message: 'Ghi danh khóa học thành công! Chúc bạn học tập tốt.',
      enrollment
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user's enrolled courses
// @route   GET /api/enrollments/my-courses
// @access  Private (Student)
const getMyEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate({
        path: 'course',
        populate: [
          { path: 'teacher', select: 'name email avatar headline' },
          { path: 'category', select: 'name slug icon' }
        ]
      })
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: enrollments.length,
      enrollments
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Check enrollment status for a course
// @route   GET /api/enrollments/status/:courseId
// @access  Private
const getCourseEnrollmentStatus = async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: req.params.courseId
    });

    res.status(200).json({
      success: true,
      isEnrolled: !!enrollment,
      enrollment: enrollment || null
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update learning progress (mark material completed)
// @route   PUT /api/enrollments/:courseId/progress
// @access  Private (Student)
const updateProgress = async (req, res) => {
  try {
    const { materialId } = req.body;
    const { courseId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Khóa học không tồn tại' });
    }

    let enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: courseId
    });

    if (!enrollment) {
      return res.status(404).json({ success: false, message: 'Bạn chưa ghi danh vào khóa học này' });
    }

    if (materialId) {
      const alreadyCompleted = enrollment.completedMaterials.some(
        (id) => id.toString() === materialId.toString()
      );

      if (!alreadyCompleted) {
        enrollment.completedMaterials.push(materialId);
      }
    }

    const totalMaterials = course.materials.length;
    if (totalMaterials > 0) {
      const completedCount = enrollment.completedMaterials.length;
      enrollment.progress = Math.min(100, Math.round((completedCount / totalMaterials) * 100));
    } else {
      enrollment.progress = 100;
    }

    if (enrollment.progress === 100) {
      enrollment.status = 'completed';
    }

    await enrollment.save();

    res.status(200).json({
      success: true,
      message: 'Cập nhật tiến độ học tập thành công',
      progress: enrollment.progress,
      completedMaterials: enrollment.completedMaterials,
      status: enrollment.status
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get list of students enrolled in a course
// @route   GET /api/enrollments/course/:courseId/students
// @access  Private (Teacher owner, Admin)
const getCourseStudents = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy khóa học' });
    }

    if (req.user.role === 'teacher' && course.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền xem danh sách lớp này' });
    }

    const enrollments = await Enrollment.find({ course: req.params.courseId })
      .populate('student', 'name email avatar bio createdAt isLocked')
      .sort({ enrolledAt: -1 });

    res.status(200).json({
      success: true,
      count: enrollments.length,
      enrollments
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  enrollCourse,
  getMyEnrollments,
  getCourseEnrollmentStatus,
  updateProgress,
  getCourseStudents
};
