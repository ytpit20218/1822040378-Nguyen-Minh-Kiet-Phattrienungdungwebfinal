import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import CertificateModal from '../components/CertificateModal';
import {
  BookOpen,
  CheckCircle2,
  ArrowRight,
  Award,
  ClipboardList
} from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCertEnrollment, setSelectedCertEnrollment] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [enrollRes, statsRes] = await Promise.all([
        api.get('/enrollments/my-courses'),
        api.get('/dashboard/student')
      ]);

      if (enrollRes.data.success) {
        setEnrollments(enrollRes.data.enrollments);
      }
      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Đang tải góc học tập của bạn..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block mb-1">
            Góc học tập sinh viên
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Xin chào, {user?.name}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Theo dõi tiến trình học phần, danh sách bài giảng và hoàn thành bài tập đúng hạn.
          </p>
        </div>

        <Link
          to="/courses"
          className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 self-start md:self-auto shrink-0"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Tìm kiếm Khóa học</span>
        </Link>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase">Khóa đã ghi danh</span>
            <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center">
              <BookOpen className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {stats?.totalEnrolled || enrollments.length}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase">Đã hoàn thành</span>
            <div className="w-7 h-7 rounded-md bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {stats?.completedCourses || 0}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase">Bài tập đã nộp</span>
            <div className="w-7 h-7 rounded-md bg-blue-50 text-blue-700 flex items-center justify-center">
              <ClipboardList className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {stats?.totalSubmitted || 0}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase">Điểm trung bình</span>
            <div className="w-7 h-7 rounded-md bg-amber-50 text-amber-800 flex items-center justify-center">
              <Award className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            {stats?.averageScore ? `${stats.averageScore}/100` : '—'}
          </p>
        </div>
      </div>

      {/* Enrolled Courses Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Khóa học Đang tham gia</h2>
          <span className="text-xs font-medium text-slate-500">
            {enrollments.length} lớp học
          </span>
        </div>

        {enrollments.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center max-w-md mx-auto">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
            <h3 className="text-sm font-semibold text-slate-800">Bạn chưa ghi danh khóa học nào</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Khám phá danh sách các khóa học mở để bắt đầu học tập.
            </p>
            <Link
              to="/courses"
              className="px-3.5 py-2 bg-slate-900 text-white font-semibold text-xs rounded-lg transition-colors inline-block"
            >
              Khám phá Khóa học
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {enrollments.map((enr) => {
              const course = enr.course;
              if (!course) return null;
              return (
                <div
                  key={enr._id}
                  className="bg-white rounded-xl border border-slate-200 shadow-subtle overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div>
                    <div className="aspect-video w-full bg-slate-100 overflow-hidden relative border-b border-slate-100">
                      <img
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2.5 left-2.5">
                        <span className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-slate-900/90 text-white shadow-xs">
                          {course.category?.name || 'Chuyên ngành'}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-slate-200 overflow-hidden text-[10px] font-semibold text-slate-700 flex items-center justify-center shrink-0">
                          {course.teacher?.avatar ? (
                            <img src={course.teacher.avatar} alt={course.teacher.name} className="w-full h-full object-cover" />
                          ) : (
                            course.teacher?.name?.charAt(0) || 'T'
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500 font-medium truncate">
                          {course.teacher?.name}
                        </span>
                      </div>

                      <h3 className="font-semibold text-slate-900 text-sm line-clamp-2 leading-snug">
                        {course.title}
                      </h3>

                      {/* Progress */}
                      <div className="space-y-1 pt-1">
                        <div className="flex items-center justify-between text-[11px] font-medium">
                          <span className="text-slate-500">Tiến độ bài học</span>
                          <span className="text-slate-900 font-semibold">{enr.progress || 0}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-slate-900 rounded-full transition-all duration-300"
                            style={{ width: `${enr.progress || 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 pt-0 flex items-center gap-2">
                    <Link
                      to={`/classroom/${course._id}`}
                      className="flex-1 py-2 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-900 hover:text-white hover:border-slate-900 text-slate-800 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <span>Vào phòng học</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    {enr.progress === 100 && (
                      <button
                        onClick={() => setSelectedCertEnrollment(enr)}
                        className="py-2 px-3 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold text-xs transition-colors flex items-center gap-1 shrink-0"
                        title="Xem và tải Chứng chỉ hoàn thành"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Chứng chỉ</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Certificate Modal */}
      <CertificateModal
        isOpen={Boolean(selectedCertEnrollment)}
        onClose={() => setSelectedCertEnrollment(null)}
        studentName={user?.name}
        courseTitle={selectedCertEnrollment?.course?.title}
        teacherName={selectedCertEnrollment?.course?.teacher?.name}
        completedDate={selectedCertEnrollment?.updatedAt}
        enrollmentId={selectedCertEnrollment?._id}
      />
    </div>
  );
};

export default StudentDashboard;
