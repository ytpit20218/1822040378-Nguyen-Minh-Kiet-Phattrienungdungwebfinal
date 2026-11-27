import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import CourseCard from '../components/CourseCard';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  BookOpen,
  Users,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Code2,
  Layers,
  GraduationCap,
  Award,
  Palette,
  Cpu,
  Database,
  PlayCircle,
  Clock,
  FileText,
  Sparkles
} from 'lucide-react';

const HomePage = () => {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [coursesRes, catRes] = await Promise.all([
          api.get('/courses'),
          api.get('/categories')
        ]);
        if (coursesRes.data.success) {
          setCourses(coursesRes.data.courses.slice(0, 4));
        }
        if (catRes.data.success) {
          setCategories(catRes.data.categories);
        }
      } catch (err) {
        console.error('Error fetching home data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Helper to pick contextual icon and tint for each category
  const getCategoryMeta = (name = '', slug = '') => {
    const text = (name + ' ' + slug).toLowerCase();
    if (text.includes('ui') || text.includes('ux') || text.includes('thiết kế')) {
      return {
        icon: <Palette className="w-4 h-4" />,
        bgColor: 'bg-rose-50 text-rose-700 border-rose-200'
      };
    }
    if (text.includes('ai') || text.includes('dữ liệu') || text.includes('data')) {
      return {
        icon: <Cpu className="w-4 h-4" />,
        bgColor: 'bg-purple-50 text-purple-700 border-purple-200'
      };
    }
    if (text.includes('backend') || text.includes('cơ sở dữ liệu') || text.includes('database')) {
      return {
        icon: <Database className="w-4 h-4" />,
        bgColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
      };
    }
    return {
      icon: <Code2 className="w-4 h-4" />,
      bgColor: 'bg-blue-50 text-blue-700 border-blue-200'
    };
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200 pt-10 sm:pt-14 pb-14 sm:pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Headlines & CTA */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-600"></span>
                <span>Học phần Lập trình Web</span>
                <span className="text-slate-300">•</span>
                <span>Kiến trúc MERN Stack Chuẩn</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                Hệ thống Lớp học <br className="hidden sm:inline" />
                <span className="text-brand-600">&amp; Đào tạo Trực tuyến</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                Nền tảng kết nối giảng viên và sinh viên trong quản lý học phần, biên soạn giáo trình đa phương tiện (PDF, Video, Bài đọc), theo dõi tiến độ và đánh giá bài nộp với phản hồi chấm điểm tức thì.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/courses"
                  className="px-5 py-3 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs sm:text-sm transition-colors flex items-center gap-2 shadow-sm"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Khám phá Khóa học</span>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-3 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-semibold text-xs sm:text-sm transition-colors"
                >
                  Đăng ký tài khoản
                </Link>
              </div>

              {/* Trust & Academic Note */}
              <div className="pt-2 flex items-center gap-4 text-xs text-slate-500">
                <div className="flex -space-x-1.5 overflow-hidden">
                  <div className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-slate-800 text-white flex items-center justify-center font-bold text-[10px]">
                    A
                  </div>
                  <div className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-brand-600 text-white flex items-center justify-center font-bold text-[10px]">
                    T
                  </div>
                  <div className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px]">
                    S
                  </div>
                </div>
                <span>Phân quyền 3 vai trò: Quản trị viên, Giảng viên &amp; Sinh viên</span>
              </div>
            </div>

            {/* Right Column: Interactive Classroom Preview Card */}
            <div className="lg:col-span-5">
              <div className="bg-slate-900 rounded-2xl p-5 sm:p-6 text-white border border-slate-800 shadow-xl relative">
                {/* Window top bar */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></span>
                    <span className="ml-2 text-slate-400 font-mono text-[11px]">EduSphere Classroom v1.0</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-800">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    Lớp đang mở
                  </span>
                </div>

                {/* Course preview snippet */}
                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] font-bold text-brand-400 uppercase tracking-wider">
                      Lập trình Web • MERN Stack
                    </span>
                    <h3 className="text-base font-bold text-white mt-0.5 leading-snug">
                      Phát triển Ứng dụng Web Fullstack Hiện đại
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Giảng viên: <span className="text-slate-200 font-medium">ThS. Trần Thị Mai</span> • 35 bài giảng
                    </p>
                  </div>

                  {/* Active Lesson Progress */}
                  <div className="p-3.5 rounded-xl bg-slate-800/90 border border-slate-700/80 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 text-slate-200 font-semibold truncate">
                        <PlayCircle className="w-4 h-4 text-brand-400 shrink-0" />
                        Bài 3: Kiến trúc REST API &amp; JWT
                      </span>
                      <span className="text-slate-400 text-[11px] shrink-0 font-mono">25 phút</span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                        <span>Tiến độ học tập</span>
                        <span className="font-semibold text-brand-400 font-mono">68%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full bg-brand-500 rounded-full" style={{ width: '68%' }}></div>
                      </div>
                    </div>
                  </div>

                  {/* Assignment snapshot */}
                  <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-0.5">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        <span>Bài tập 1: Xây dựng JWT Auth</span>
                      </div>
                      <p className="text-xs font-semibold text-emerald-400 flex items-center gap-1 font-mono">
                        <Award className="w-3.5 h-3.5 text-emerald-400" />
                        Điểm số: 9.5 / 10 • Xuất sắc
                      </p>
                    </div>

                    <span className="text-[11px] px-2 py-1 rounded bg-slate-700 text-slate-300 font-medium shrink-0">
                      Đã chấm điểm
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 pt-8 border-t border-slate-200">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold mb-2.5">
                <Users className="w-4 h-4" />
              </div>
              <span className="text-base font-bold text-slate-900 block">3 Nhóm Quyền</span>
              <span className="text-xs text-slate-500 font-medium mt-0.5 block">Admin, Giảng viên &amp; Sinh viên</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold mb-2.5">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="text-base font-bold text-slate-900 block">Xác thực JWT Token</span>
              <span className="text-xs text-slate-500 font-medium mt-0.5 block">Bảo mật RBAC &amp; Khóa tài khoản</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold mb-2.5">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="text-base font-bold text-slate-900 block">Giáo trình Đa định dạng</span>
              <span className="text-xs text-slate-500 font-medium mt-0.5 block">Tài liệu PDF, Video &amp; Bài đọc</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold mb-2.5">
                <Award className="w-4 h-4" />
              </div>
              <span className="text-base font-bold text-slate-900 block">Chấm điểm &amp; Nhận xét</span>
              <span className="text-xs text-slate-500 font-medium mt-0.5 block">Thang điểm 100 &amp; Phản hồi chi tiết</span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Danh mục Chuyên ngành</h2>
            <p className="text-xs text-slate-500 mt-0.5">Các lĩnh vực đào tạo đang được triển khai trên hệ thống</p>
          </div>
          <Link
            to="/courses"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 transition-colors"
          >
            Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const meta = getCategoryMeta(cat.name, cat.slug);
            return (
              <Link
                key={cat._id}
                to={`/courses?category=${cat._id}`}
                className="group p-5 rounded-xl bg-white border border-slate-200 hover:border-brand-300 hover:shadow-xs transition-all flex flex-col justify-between"
              >
                <div>
                  <div className={`w-8 h-8 rounded-lg border flex items-center justify-center font-bold mb-3 ${meta.bgColor}`}>
                    {meta.icon}
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm mb-1 group-hover:text-brand-600 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-[12px] text-slate-500 line-clamp-2 leading-relaxed">
                    {cat.description || 'Chuyên đề đào tạo chuẩn học thuật.'}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-medium text-slate-400 group-hover:text-brand-600 transition-colors">
                  <span>{cat.courseCount || 0} khóa học</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Courses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Khóa học Đang mở</h2>
            <p className="text-xs text-slate-500 mt-0.5">Các lớp học sẵn sàng cho sinh viên ghi danh và học tập</p>
          </div>
          <Link
            to="/courses"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 transition-colors"
          >
            Xem toàn bộ <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner text="Đang tải danh sách khóa học..." />
        ) : courses.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500">Chưa có khóa học nào được đăng tải.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {courses.map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>
        )}
      </section>

      {/* Core Architectural Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border border-slate-200 rounded-xl bg-white p-6 sm:p-8">
          <div className="max-w-2xl mb-8">
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 block mb-1">
              Quy chuẩn Kỹ thuật
            </span>
            <h2 className="text-xl font-bold text-slate-900">
              Kiến trúc Phân tầng &amp; Nghiệp vụ Hệ thống
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold mb-2 border border-blue-200">
                <Users className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Phân quyền Vai trò (RBAC)</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tách biệt các lớp quyền Admin, Giảng viên và Sinh viên thông qua Middleware kiểm tra JWT và cơ chế vô hiệu hóa tài khoản (isLocked).
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold mb-2 border border-indigo-200">
                <Layers className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Giáo trình Đa phương tiện</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Hỗ trợ tệp tài liệu PDF đính kèm qua Multer, tích hợp bài giảng video nhúng và trình bày bài đọc văn bản có cấu trúc rõ ràng.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold mb-2 border border-amber-200">
                <Award className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Đánh giá &amp; Chấm bài tập</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Sinh viên nộp bài trực tuyến kèm tệp đính kèm. Giảng viên theo dõi hạn nộp, chấm điểm theo thang điểm chuẩn và ghi nhận xét.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
