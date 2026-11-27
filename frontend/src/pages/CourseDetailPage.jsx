import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { LevelBadge } from '../components/Badge';
import {
  BookOpen,
  Users,
  Clock,
  CheckCircle2,
  FileText,
  Video,
  BookMarked,
  ArrowRight,
  Lock,
  Edit,
  ClipboardList
} from 'lucide-react';

const CourseDetailPage = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [assignmentCount, setAssignmentCount] = useState(0);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [loading, setLoading] = useState(true);

  const { user, isAuthenticated, isStudent, isTeacher, isAdmin } = useAuth();
  const { success, error, info } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourseDetails();
  }, [id]);

  useEffect(() => {
    if (isAuthenticated && course) {
      checkEnrollmentStatus();
    }
  }, [isAuthenticated, course]);

  const fetchCourseDetails = async () => {
    try {
      const res = await api.get(`/courses/${id}`);
      if (res.data.success) {
        setCourse(res.data.course);
        setAssignmentCount(res.data.assignmentCount || 0);
      }
    } catch (err) {
      console.error(err);
      error('Không thể tải thông tin khóa học');
    } finally {
      setLoading(false);
    }
  };

  const checkEnrollmentStatus = async () => {
    try {
      const res = await api.get(`/enrollments/status/${id}`);
      if (res.data.success) {
        setIsEnrolled(res.data.isEnrolled);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      info('Vui lòng đăng nhập tài khoản sinh viên để ghi danh khóa học');
      navigate(`/login?redirect=/courses/${id}`);
      return;
    }

    if (!isStudent) {
      info('Chỉ tài khoản Sinh viên mới có thể ghi danh vào lớp học');
      return;
    }

    setEnrolling(true);
    try {
      const res = await api.post(`/enrollments/${id}`);
      if (res.data.success) {
        success('Ghi danh khóa học thành công!');
        setIsEnrolled(true);
        navigate(`/classroom/${id}`);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Ghi danh thất bại. Vui lòng thử lại.';
      error(msg);
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Đang tải thông tin chi tiết khóa học..." />;
  }

  if (!course) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-lg font-bold text-slate-800">Không tìm thấy khóa học</h2>
        <Link to="/courses" className="mt-3 inline-block px-4 py-2 bg-slate-900 text-white font-semibold rounded-lg text-xs">
          Quay lại danh sách khóa học
        </Link>
      </div>
    );
  }

  const isOwner = user && (user._id === course.teacher?._id || isAdmin);

  return (
    <div className="pb-16">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Left Info */}
            <div className="lg:col-span-2 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {course.category && (
                  <span className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-slate-800 text-slate-200 border border-slate-700">
                    {course.category.name}
                  </span>
                )}
                <LevelBadge level={course.level} />
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-snug">
                {course.title}
              </h1>

              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-2xl">
                {course.shortDescription || course.description.substring(0, 180) + '...'}
              </p>

              {/* Meta info */}
              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-300 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-slate-700 overflow-hidden flex items-center justify-center font-bold text-white text-[10px]">
                    {course.teacher?.avatar ? (
                      <img src={course.teacher.avatar} alt={course.teacher.name} className="w-full h-full object-cover" />
                    ) : (
                      course.teacher?.name?.charAt(0) || 'T'
                    )}
                  </div>
                  <span>{course.teacher?.name}</span>
                </div>

                <div className="flex items-center gap-1.5 text-slate-400">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{course.materials?.length || 0} bài giảng</span>
                </div>

                <div className="flex items-center gap-1.5 text-slate-400">
                  <Users className="w-3.5 h-3.5" />
                  <span>{course.enrolledCount || 0} học viên</span>
                </div>

                <div className="flex items-center gap-1.5 text-slate-400">
                  <ClipboardList className="w-3.5 h-3.5" />
                  <span>{assignmentCount} bài tập</span>
                </div>
              </div>
            </div>

            {/* Right Card / CTA */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl p-5 text-slate-900 border border-slate-200 shadow-card space-y-4">
                <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-2">
                  {isEnrolled ? (
                    <Link
                      to={`/classroom/${course._id}`}
                      className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <span>Vào phòng học</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <button
                      onClick={handleEnroll}
                      disabled={enrolling}
                      className="w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 disabled:opacity-70"
                    >
                      {enrolling ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <span>Ghi danh khóa học (Miễn phí)</span>
                      )}
                    </button>
                  )}

                  {isOwner && (
                    <Link
                      to={`/teacher/courses/${course._id}/edit`}
                      className="w-full py-2 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Edit className="w-3 h-3" />
                      <span>Biên soạn & Quản lý đề cương</span>
                    </Link>
                  )}
                </div>

                <ul className="text-[12px] text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                    <span>Giáo trình PDF, Video bài giảng & Bài đọc</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                    <span>Nộp bài tập trực tuyến và nhận chấm điểm</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                    <span>Theo dõi tiến độ hoàn thành học phần</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Syllabus and Overview */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <h2 className="text-base font-bold text-slate-900 mb-3">Mô tả Khóa học</h2>
            <div className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {course.description}
            </div>
          </div>

          {/* Curriculum */}
          <div className="bg-white rounded-xl p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Đề cương & Danh sách Bài giảng</h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Tổng số {course.materials?.length || 0} bài học
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {course.materials?.length === 0 ? (
                <p className="text-xs text-slate-500 italic">Khóa học này chưa có bài học nào được đăng tải.</p>
              ) : (
                course.materials.map((mat, idx) => (
                  <div
                    key={mat._id || idx}
                    className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-md bg-white border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
                        {mat.type === 'pdf' && <FileText className="w-3.5 h-3.5 text-rose-500" />}
                        {mat.type === 'video' && <Video className="w-3.5 h-3.5 text-blue-600" />}
                        {mat.type === 'reading' && <BookMarked className="w-3.5 h-3.5 text-emerald-600" />}
                      </div>
                      <div>
                        <span className="text-[10px] font-medium text-slate-400 block">Bài {idx + 1}</span>
                        <h4 className="text-xs font-semibold text-slate-800 leading-snug">{mat.title}</h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1 text-[11px]">
                        <Clock className="w-3 h-3" />
                        {mat.durationMinutes || 15} phút
                      </span>
                      {!isEnrolled && <Lock className="w-3 h-3 text-slate-300" />}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Teacher Bio */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-xl p-5 border border-slate-200">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Giảng viên phụ trách
            </h3>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-10 h-10 rounded-md bg-slate-100 overflow-hidden flex items-center justify-center text-slate-700 font-bold text-sm border border-slate-200">
                {course.teacher?.avatar ? (
                  <img src={course.teacher.avatar} alt={course.teacher.name} className="w-full h-full object-cover" />
                ) : (
                  course.teacher?.name?.charAt(0) || 'T'
                )}
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 text-xs">{course.teacher?.name}</h4>
                <p className="text-[11px] text-slate-500">{course.teacher?.headline || 'Giảng viên'}</p>
                <p className="text-[11px] text-slate-400">{course.teacher?.email}</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
              {course.teacher?.bio || 'Giảng viên phụ trách môn học và trực tiếp hướng dẫn sinh viên.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetailPage;
