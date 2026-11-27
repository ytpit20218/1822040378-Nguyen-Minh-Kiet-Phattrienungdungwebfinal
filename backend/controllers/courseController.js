const Course = require('../models/Course');
const Category = require('../models/Category');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');

// @desc    Get all published courses (with search & category filter)
// @route   GET /api/courses
// @access  Public
const getAllCourses = async (req, res) => {
  try {
    const { category, search, level } = req.query;
    const query = { status: 'published' };

    if (category) {
      query.category = category;
    }

    if (level) {
      query.level = level;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const courses = await Course.find(query)
      .populate('category', 'name slug icon')
      .populate('teacher', 'name email avatar headline')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: courses.length,
      courses
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single course by ID or slug
// @route   GET /api/courses/:id
// @access  Public
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('category', 'name slug icon')
      .populate('teacher', 'name email avatar headline bio');

    if (!course) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy khóa học' });
    }

    // Get assignments count for this course
    const assignmentCount = await Assignment.countDocuments({ course: course._id });

    res.status(200).json({
      success: true,
      course,
      assignmentCount
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create course
// @route   POST /api/courses
// @access  Private (Teacher, Admin)
const createCourse = async (req, res) => {
  try {
    const { title, description, shortDescription, category, level, thumbnail, status } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp đầy đủ tên khóa học, mô tả và danh mục'
      });
    }

    // Verify category exists
    const cat = await Category.findById(category);
    if (!cat) {
      return res.status(400).json({ success: false, message: 'Danh mục không tồn tại' });
    }

    const course = await Course.create({
      title,
      description,
      shortDescription: shortDescription || description.substring(0, 150) + '...',
      category,
      teacher: req.user._id,
      level: level || 'Beginner',
      thumbnail: thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800',
      status: status || 'published',
      materials: []
    });

    const populatedCourse = await Course.findById(course._id)
      .populate('category', 'name slug')
      .populate('teacher', 'name email avatar');

    res.status(201).json({
      success: true,
      message: 'Tạo khóa học mới thành công',
      course: populatedCourse
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private (Teacher owner, Admin)
const updateCourse = async (req, res) => {
  try {
    let course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy khóa học' });
    }

    // Check ownership if teacher
    if (req.user.role === 'teacher' && course.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn chỉ có thể chỉnh sửa khóa học do chính mình tạo'
      });
    }

    const { title, description, shortDescription, category, level, thumbnail, status } = req.body;

    if (category) {
      const cat = await Category.findById(category);
      if (!cat) {
        return res.status(400).json({ success: false, message: 'Danh mục không hợp lệ' });
      }
      course.category = category;
    }

    if (title) course.title = title;
    if (description) course.description = description;
    if (shortDescription !== undefined) course.shortDescription = shortDescription;
    if (level) course.level = level;
    if (thumbnail) course.thumbnail = thumbnail;
    if (status) course.status = status;

    await course.save();

    const updatedCourse = await Course.findById(course._id)
      .populate('category', 'name slug')
      .populate('teacher', 'name email avatar');

    res.status(200).json({
      success: true,
      message: 'Cập nhật thông tin khóa học thành công',
      course: updatedCourse
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private (Teacher owner, Admin)
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy khóa học' });
    }

    if (req.user.role === 'teacher' && course.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xóa khóa học của giảng viên khác'
      });
    }

    // Delete enrollments and assignments related to this course
    await Enrollment.deleteMany({ course: course._id });
    await Assignment.deleteMany({ course: course._id });
    await course.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Đã xóa khóa học thành công'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get courses created by current teacher
// @route   GET /api/courses/teacher/my-courses
// @access  Private (Teacher, Admin)
const getTeacherCourses = async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { teacher: req.user._id };
    const courses = await Course.find(query)
      .populate('category', 'name slug')
      .populate('teacher', 'name email avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: courses.length,
      courses
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add material (PDF, Video link, Reading) to course
// @route   POST /api/courses/:id/materials
// @access  Private (Teacher owner, Admin)
const addMaterial = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy khóa học' });
    }

    if (req.user.role === 'teacher' && course.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thêm tài liệu vào khóa học này'
      });
    }

    const { title, description, type, url, fileUrl, content, durationMinutes } = req.body;

    if (!title || !type) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp tiêu đề và loại tài liệu (pdf, video, reading)'
      });
    }

    const newMaterial = {
      title,
      description: description || '',
      type,
      url: url || '',
      fileUrl: fileUrl || '',
      content: content || '',
      durationMinutes: Number(durationMinutes) || 15,
      order: course.materials.length + 1
    };

    course.materials.push(newMaterial);
    await course.save();

    res.status(201).json({
      success: true,
      message: 'Thêm tài liệu bài học thành công',
      materials: course.materials
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update material in course
// @route   PUT /api/courses/:id/materials/:materialId
// @access  Private (Teacher owner, Admin)
const updateMaterial = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy khóa học' });
    }

    if (req.user.role === 'teacher' && course.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền sửa tài liệu này' });
    }

    const material = course.materials.id(req.params.materialId);
    if (!material) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài liệu' });
    }

    const { title, description, type, url, fileUrl, content, durationMinutes } = req.body;
    if (title) material.title = title;
    if (description !== undefined) material.description = description;
    if (type) material.type = type;
    if (url !== undefined) material.url = url;
    if (fileUrl !== undefined) material.fileUrl = fileUrl;
    if (content !== undefined) material.content = content;
    if (durationMinutes !== undefined) material.durationMinutes = Number(durationMinutes);

    await course.save();

    res.status(200).json({
      success: true,
      message: 'Cập nhật tài liệu thành công',
      materials: course.materials
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete material from course
// @route   DELETE /api/courses/:id/materials/:materialId
// @access  Private (Teacher owner, Admin)
const deleteMaterial = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy khóa học' });
    }

    if (req.user.role === 'teacher' && course.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền xóa tài liệu này' });
    }

    course.materials = course.materials.filter(
      (m) => m._id.toString() !== req.params.materialId
    );

    await course.save();

    res.status(200).json({
      success: true,
      message: 'Đã xóa tài liệu khỏi khóa học',
      materials: course.materials
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getTeacherCourses,
  addMaterial,
  updateMaterial,
  deleteMaterial
};
