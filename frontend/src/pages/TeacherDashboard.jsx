import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { LevelBadge, StatusBadge } from '../components/Badge';
import {
  BookOpen,
  Users,
  Plus,
  Edit,
  Trash2,
  ClipboardList,
  Clock,
  Search,
  ExternalLink,
  GraduationCap
} from 'lucide-react';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Create course modal state
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newCourse, setNewCourse] = useState({
    title: '',
    category: '',
    level: 'Beginner',
    shortDescription: '',
    description: '',
    thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800',
    status: 'published'
  });
  const [creating, setCreating] = useState(false);

  // Enrolled students modal
  const [studentsModalOpen, setStudentsModalOpen] = useState(false);
  const [selectedCourseForStudents, setSelectedCourseForStudents] = useState(null);
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  useEffect(() => {
    fetchTeacherData();
  }, []);

  const fetchTeacherData = async () => {
    try {
      const [coursesRes, statsRes, catRes] = await Promise.all([
        api.get('/courses/teacher/my-courses'),
        api.get('/dashboard/teacher'),
        api.get('/categories')
      ]);

      if (coursesRes.data.success) {
        setCourses(coursesRes.data.courses);
      }
      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
      }
      if (catRes.data.success) {
        setCategories(catRes.data.categories);
        if (catRes.data.categories.length > 0 && !newCourse.category) {
          setNewCourse((prev) => ({ ...prev, category: catRes.data.categories[0]._id }));
        }
      }
    } catch (err) {
      console.error(err);
      error('Lỗi khi tải dữ liệu giảng viên');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (!newCourse.title || !newCourse.description || !newCourse.category) {
      error('Vui lòng điền đầy đủ tên, mô tả và chọn danh mục khóa học');
      return;
    }

    setCreating(true);
    try {
      const res = await api.post('/courses', newCourse);
      if (res.data.success) {
        success('Tạo khóa học mới thành công!');
        setCreateModalOpen(false);
        setNewCourse({
          title: '',
          category: categories[0]?._id || '',
          level: 'Beginner',
          shortDescription: '',
          description: '',
          thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800',
          status: 'published'
        });
        fetchTeacherData();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi tạo khóa học');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteCourse = async (courseId, courseTitle) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa khóa học "${courseTitle}"? Hành động này không thể hoàn tác.`)) {
      return;
    }

    try {
      const res = await api.delete(`/courses/${courseId}`);
      if (res.data.success) {
        success('Đã xóa khóa học thành công');
        setCourses((prev) => prev.filter((c) => c._id !== courseId));
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi xóa khóa học');
    }
  };

  const handleViewStudents = async (course) => {
    setSelectedCourseForStudents(course);
    setStudentsModalOpen(true);
    setLoadingStudents(true);
    try {
      const res = await api.get(`/enrollments/course/${course._id}/students`);
      if (res.data.success) {
        setEnrolledStudents(res.data.enrollments);
      }
    } catch (err) {
      error('Không thể tải danh sách sinh viên');
    } finally {
      setLoadingStudents(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Đang tải dữ liệu giảng viên..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Banner */}
      <div className="bg-slate-900 rounded-xl p-6 sm:p-8 text-white border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-brand-950 text-brand-300 text-xs font-semibold mb-3 border border-brand-800/80">
            <GraduationCap className="w-3.5 h-3.5 text-brand-400" />
            Không gian Giảng viên (Teacher Workspace)
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Quản lý Lớp học & Giáo trình
          </h1>
          <p className="mt-1.5 text-sm text-slate-300 max-w-xl leading-relaxed">
            Tạo khóa học mới, biên soạn tài liệu đa phương tiện và theo dõi danh sách sinh viên tham gia lớp.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setCreateModalOpen(true)}
            className="px-4 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs sm:text-sm transition-colors flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Tạo Khóa học mới
          </button>
          <Link
            to="/teacher/assignments"
            className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs sm:text-sm transition-colors flex items-center gap-2 shrink-0"
          >
            <ClipboardList className="w-4 h-4 text-slate-400" />
            Chấm bài tập
          </Link>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Khóa học của tôi</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-brand-600" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-3 font-mono">
            {stats?.totalCourses || courses.length}
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tổng Sinh viên</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Users className="w-4 h-4 text-slate-700" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-3 font-mono">
            {stats?.totalEnrollments || 0}
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Bài tập đã giao</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <ClipboardList className="w-4 h-4 text-slate-700" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-3 font-mono">
            {stats?.totalAssignments || 0}
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Bài nộp cần chấm</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-amber-700 mt-3 font-mono">
            {stats?.pendingGrading || 0}
          </p>
        </div>
      </div>

      {/* Courses Table / List */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Danh sách Khóa học & Lớp học</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Quản lý tài liệu học tập, xem danh sách sinh viên ghi danh và cập nhật trạng thái lớp.
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
            {courses.length} khóa học
          </span>
        </div>

        {courses.length === 0 ? (
          <div className="p-12 text-center">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-800">Bạn chưa tạo khóa học nào</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Nhấn nút bên dưới để tạo khóa học đầu tiên của bạn.
            </p>
            <button
              onClick={() => setCreateModalOpen(true)}
              className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs rounded-lg transition-colors"
            >
              + Tạo khóa học ngay
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {courses.map((course) => (
              <div
                key={course._id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className="w-20 h-14 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold border border-slate-200">
                        {course.category?.name || 'Chưa phân loại'}
                      </span>
                      <LevelBadge level={course.level} />
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                          course.status === 'published'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {course.status === 'published' ? 'Đang mở' : 'Bản nháp'}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 leading-snug">
                      <Link to={`/courses/${course._id}`} className="hover:text-brand-600 transition-colors">
                        {course.title}
                      </Link>
                    </h3>

                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                      <span>{course.materials?.length || 0} bài giảng</span>
                      <span>•</span>
                      <span>{course.enrolledCount || 0} học viên</span>
                      <span>•</span>
                      <span>Tạo: {new Date(course.createdAt).toLocaleDateString('vi-VN')}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                  <button
                    onClick={() => handleViewStudents(course)}
                    className="px-3 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    title="Xem danh sách học viên"
                  >
                    <Users className="w-3.5 h-3.5 text-slate-600" />
                    <span>Học viên ({course.enrolledCount || 0})</span>
                  </button>

                  <Link
                    to={`/teacher/courses/${course._id}/edit`}
                    className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-brand-600 hover:text-white text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-200"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Nội dung & Bài giảng</span>
                  </Link>

                  <button
                    onClick={() => handleDeleteCourse(course._id, course.title)}
                    className="p-2 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 transition-colors"
                    title="Xóa khóa học"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Course Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Tạo Khóa học / Lớp học Mới"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateCourse} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Tên Khóa học / Lớp học *
            </label>
            <input
              type="text"
              value={newCourse.title}
              onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
              placeholder="Ví dụ: Lập trình Web Fullstack với MERN Stack"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Danh mục đào tạo *
              </label>
              <select
                value={newCourse.category}
                onChange={(e) => setNewCourse({ ...newCourse, category: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500 bg-white"
                required
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Trình độ
              </label>
              <select
                value={newCourse.level}
                onChange={(e) => setNewCourse({ ...newCourse, level: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500 bg-white"
              >
                <option value="Beginner">Cơ bản (Beginner)</option>
                <option value="Intermediate">Trung cấp (Intermediate)</option>
                <option value="Advanced">Nâng cao (Advanced)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Ảnh Thumbnail (URL)
            </label>
            <input
              type="text"
              value={newCourse.thumbnail}
              onChange={(e) => setNewCourse({ ...newCourse, thumbnail: e.target.value })}
              placeholder="https://..."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Mô tả ngắn gọn
            </label>
            <input
              type="text"
              value={newCourse.shortDescription}
              onChange={(e) => setNewCourse({ ...newCourse, shortDescription: e.target.value })}
              placeholder="Tóm tắt nội dung chính khóa học..."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Mô tả chi tiết khóa học *
            </label>
            <textarea
              rows={4}
              value={newCourse.description}
              onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
              placeholder="Nội dung khóa học, mục tiêu, yêu cầu..."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
              required
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold disabled:opacity-60 transition-colors"
            >
              {creating ? 'Đang lưu...' : 'Tạo Khóa học'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Enrolled Students Modal */}
      <Modal
        isOpen={studentsModalOpen}
        onClose={() => setStudentsModalOpen(false)}
        title={`Danh sách Sinh viên: ${selectedCourseForStudents?.title}`}
        maxWidth="max-w-2xl"
      >
        {loadingStudents ? (
          <LoadingSpinner text="Đang tải danh sách sinh viên..." />
        ) : enrolledStudents.length === 0 ? (
          <div className="py-8 text-center text-slate-500 text-xs">
            Chưa có sinh viên nào ghi danh vào khóa học này.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 max-h-[450px] overflow-y-auto">
            {enrolledStudents.map((enr) => (
              <div key={enr._id} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-700 overflow-hidden border border-slate-200">
                    {enr.student?.avatar ? (
                      <img src={enr.student.avatar} alt={enr.student.name} className="w-full h-full object-cover" />
                    ) : (
                      enr.student?.name?.charAt(0) || 'S'
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">{enr.student?.name}</h4>
                    <p className="text-slate-400 text-[11px]">{enr.student?.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="font-semibold text-brand-600 block">{enr.progress || 0}% hoàn thành</span>
                    <span className="text-[10px] text-slate-400">
                      Ghi danh: {new Date(enr.enrolledAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                  <StatusBadge isLocked={enr.student?.isLocked} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default TeacherDashboard;
