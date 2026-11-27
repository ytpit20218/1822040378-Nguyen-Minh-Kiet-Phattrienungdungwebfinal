import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import CertificateModal from '../components/CertificateModal';
import LessonDiscussion from '../components/LessonDiscussion';
import ClassroomQuizzes from '../components/ClassroomQuizzes';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  FileText,
  Video,
  BookMarked,
  Download,
  ExternalLink,
  ChevronRight,
  ClipboardList,
  UploadCloud,
  Send,
  Award,
  Clock,
  ArrowLeft,
  AlertCircle,
  HelpCircle
} from 'lucide-react';

const ClassroomPage = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [activeTab, setActiveTab] = useState('lessons'); // 'lessons' | 'assignments' | 'quizzes'
  const [currentMaterialIndex, setCurrentMaterialIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [certModalOpen, setCertModalOpen] = useState(false);

  // Assignment submission modal
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissionText, setSubmissionText] = useState('');
  const [submissionFile, setSubmissionFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { user, isStudent } = useAuth();
  const { success, error } = useToast();

  useEffect(() => {
    fetchClassroomData();
  }, [courseId]);

  const fetchClassroomData = async () => {
    try {
      const [courseRes, enrollRes, assignRes] = await Promise.all([
        api.get(`/courses/${courseId}`),
        api.get(`/enrollments/status/${courseId}`),
        api.get(`/assignments/course/${courseId}`)
      ]);

      if (courseRes.data.success) {
        setCourse(courseRes.data.course);
      }
      if (enrollRes.data.success) {
        setEnrollment(enrollRes.data.enrollment);
      }
      if (assignRes.data.success) {
        setAssignments(assignRes.data.assignments);
      }
    } catch (err) {
      console.error(err);
      error('Lỗi khi tải dữ liệu phòng học');
    } finally {
      setLoading(false);
    }
  };

  const currentMaterial = course?.materials?.[currentMaterialIndex];

  const isMaterialCompleted = (matId) => {
    return enrollment?.completedMaterials?.some(
      (id) => id.toString() === matId?.toString()
    );
  };

  const handleMarkCompleted = async (matId) => {
    try {
      const res = await api.put(`/enrollments/${courseId}/progress`, {
        materialId: matId
      });
      if (res.data.success) {
        setEnrollment((prev) => ({
          ...prev,
          progress: res.data.progress,
          completedMaterials: res.data.completedMaterials,
          status: res.data.status
        }));
        success('Đã cập nhật tiến độ học tập!');
      }
    } catch (err) {
      console.error(err);
      error('Không thể cập nhật tiến độ');
    }
  };

  const openSubmitModal = (assign) => {
    setSelectedAssignment(assign);
    setSubmissionText(assign.userSubmission?.submissionText || '');
    setSubmissionFile(null);
    setSubmitModalOpen(true);
  };

  const handleSubmissionSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAssignment) return;

    if (!submissionText.trim() && !submissionFile) {
      error('Vui lòng nhập câu trả lời hoặc chọn tệp tải lên');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('submissionText', submissionText);
      if (submissionFile) {
        formData.append('file', submissionFile);
      }

      const res = await api.post(`/submissions/${selectedAssignment._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        success(res.data.message || 'Nộp bài tập thành công!');
        setSubmitModalOpen(false);
        const assignRes = await api.get(`/assignments/course/${courseId}`);
        if (assignRes.data.success) {
          setAssignments(assignRes.data.assignments);
        }
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Lỗi khi nộp bài tập';
      error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const getEmbedVideoUrl = (url) => {
    if (!url) return '';
    if (url.includes('youtube.com/watch?v=')) {
      const vid = url.split('v=')[1]?.split('&')[0];
      return `https://www.youtube.com/embed/${vid}`;
    }
    if (url.includes('youtu.be/')) {
      const vid = url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${vid}`;
    }
    return url;
  };

  if (loading) {
    return <LoadingSpinner text="Đang mở không gian lớp học trực tuyến..." />;
  }

  if (!course) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center">
        <h2 className="text-base font-bold">Không tìm thấy thông tin phòng học</h2>
        <Link to="/courses" className="mt-3 inline-block text-blue-700 font-medium text-xs">
          Quay lại khóa học
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar Navigation */}
      <div className="bg-slate-900 text-white px-4 sm:px-6 py-2.5 border-b border-slate-800 flex items-center justify-between sticky top-15 z-30">
        <div className="flex items-center gap-2.5">
          <Link
            to={`/courses/${course._id}`}
            className="p-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Quay lại khóa học"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="truncate max-w-xs sm:max-w-md">
            <h1 className="text-xs sm:text-sm font-semibold truncate text-white">{course.title}</h1>
            <p className="text-[10px] text-slate-400">Giảng viên: {course.teacher?.name}</p>
          </div>
        </div>

        {/* Progress & Tabs Switcher */}
        <div className="flex items-center gap-3">
          {enrollment && (
            <div className="hidden sm:flex items-center gap-2 text-xs">
              <span className="text-slate-400 text-[11px]">Tiến độ:</span>
              <div className="w-24 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${enrollment.progress || 0}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold text-emerald-400">{enrollment.progress || 0}%</span>
            </div>
          )}

          {enrollment && enrollment.progress === 100 && (
            <button
              onClick={() => setCertModalOpen(true)}
              className="px-2.5 py-1 rounded-md bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Award className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Chứng chỉ</span>
            </button>
          )}

          <div className="flex bg-slate-800 rounded-md p-0.5 text-xs font-medium">
            <button
              onClick={() => setActiveTab('lessons')}
              className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
                activeTab === 'lessons'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3 h-3" />
              <span>Bài học ({course.materials?.length || 0})</span>
            </button>
            <button
              onClick={() => setActiveTab('assignments')}
              className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
                activeTab === 'assignments'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ClipboardList className="w-3 h-3" />
              <span>Bài tập ({assignments.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('quizzes')}
              className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
                activeTab === 'quizzes'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <HelpCircle className="w-3 h-3" />
              <span>Trắc nghiệm</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Learning Classroom Area */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'lessons' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Material Viewer (8 Cols) */}
            <div className="lg:col-span-8 space-y-4">
              {currentMaterial ? (
                <div className="bg-white rounded-xl border border-slate-200 shadow-subtle overflow-hidden">
                  {/* Content Header */}
                  <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                          Bài {currentMaterialIndex + 1}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md font-semibold bg-slate-100 text-slate-700">
                          {currentMaterial.type.toUpperCase()}
                        </span>
                      </div>
                      <h2 className="text-base font-bold text-slate-900">{currentMaterial.title}</h2>
                    </div>

                    {/* Completion button */}
                    {isStudent && (
                      <button
                        onClick={() => handleMarkCompleted(currentMaterial._id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                          isMaterialCompleted(currentMaterial._id)
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-slate-900 hover:bg-slate-800 text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {isMaterialCompleted(currentMaterial._id)
                            ? 'Đã hoàn thành'
                            : 'Đánh dấu hoàn thành'}
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Body Content by Type */}
                  <div className="p-4 sm:p-6">
                    {/* VIDEO */}
                    {currentMaterial.type === 'video' && (
                      <div className="space-y-4">
                        <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-950 border border-slate-200">
                          <iframe
                            src={getEmbedVideoUrl(currentMaterial.url)}
                            title={currentMaterial.title}
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                        {currentMaterial.content && (
                          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                            {currentMaterial.content}
                          </div>
                        )}
                      </div>
                    )}

                    {/* PDF */}
                    {currentMaterial.type === 'pdf' && (
                      <div className="space-y-4 text-center py-8 px-4 bg-slate-50 rounded-lg border border-slate-200">
                        <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 text-rose-600 flex items-center justify-center mx-auto">
                          <FileText className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-slate-900 mb-1">
                            Tài liệu Giáo trình PDF
                          </h3>
                          <p className="text-xs text-slate-500 max-w-sm mx-auto">
                            {currentMaterial.description ||
                              'Bạn có thể xem trực tuyến hoặc tải tệp PDF về máy tính để ôn tập.'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                          <a
                            href={currentMaterial.fileUrl || currentMaterial.url || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Mở xem tài liệu</span>
                          </a>
                          <a
                            href={currentMaterial.fileUrl || currentMaterial.url || '#'}
                            download
                            className="px-3.5 py-1.5 rounded-md bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold text-xs transition-colors flex items-center gap-1.5"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Tải về máy (.PDF)</span>
                          </a>
                        </div>
                      </div>
                    )}

                    {/* READING */}
                    {currentMaterial.type === 'reading' && (
                      <div className="prose prose-slate max-w-none text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {currentMaterial.content ||
                          'Nội dung bài đọc đang được giảng viên cập nhật...'}
                      </div>
                    )}
                  </div>

                  {/* Navigation footer */}
                  <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
                    <button
                      onClick={() => setCurrentMaterialIndex((prev) => Math.max(0, prev - 1))}
                      disabled={currentMaterialIndex === 0}
                      className="px-3 py-1.5 rounded-md border border-slate-300 text-slate-700 hover:bg-white disabled:opacity-40 transition-colors font-medium"
                    >
                      Bài trước
                    </button>
                    <span className="text-slate-500 text-[11px]">
                      Bài {currentMaterialIndex + 1} / {course.materials?.length || 0}
                    </span>
                    <button
                      onClick={() =>
                        setCurrentMaterialIndex((prev) =>
                          Math.min((course.materials?.length || 1) - 1, prev + 1)
                        )
                      }
                      disabled={currentMaterialIndex === (course.materials?.length || 1) - 1}
                      className="px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white disabled:opacity-40 transition-colors font-medium flex items-center gap-1"
                    >
                      Bài tiếp theo
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl p-8 text-center border border-slate-200">
                  <p className="text-xs text-slate-500">Khóa học này chưa có bài học nào.</p>
                </div>
              )}

              {/* Lesson Q&A / Discussion */}
              {currentMaterial && (
                <LessonDiscussion
                  courseId={courseId}
                  materialId={currentMaterial._id}
                  lessonTitle={currentMaterial.title}
                />
              )}
            </div>

            {/* Right: Lesson Curriculum Sidebar (4 Cols) */}
            <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-subtle p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h3 className="font-semibold text-slate-900 text-xs uppercase tracking-wider">
                  Mục lục Bài giảng
                </h3>
                <span className="text-[11px] text-slate-500 font-medium">
                  {course.materials?.length || 0} bài
                </span>
              </div>

              <div className="space-y-1.5 max-h-[550px] overflow-y-auto pr-1">
                {course.materials?.map((mat, idx) => {
                  const completed = isMaterialCompleted(mat._id);
                  const isCurrent = currentMaterialIndex === idx;

                  return (
                    <button
                      key={mat._id || idx}
                      onClick={() => setCurrentMaterialIndex(idx)}
                      className={`w-full text-left p-2.5 rounded-lg border transition-colors flex items-start gap-2.5 ${
                        isCurrent
                          ? 'border-slate-900 bg-slate-50 font-medium'
                          : 'border-slate-100 hover:bg-slate-50'
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : isCurrent ? (
                          <div className="w-4 h-4 rounded-full border-2 border-slate-900 flex items-center justify-center">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-900" />
                          </div>
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-[10px] font-medium text-slate-400">
                            Bài {idx + 1}
                          </span>
                          <span className="text-[10px] px-1 py-0.1 rounded font-medium bg-slate-200 text-slate-700 uppercase">
                            {mat.type}
                          </span>
                        </div>
                        <h4
                          className={`text-xs leading-snug truncate ${
                            isCurrent ? 'text-slate-900 font-semibold' : 'text-slate-700'
                          }`}
                        >
                          {mat.title}
                        </h4>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Clock className="w-2.5 h-2.5" />
                          {mat.durationMinutes || 15} phút
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : activeTab === 'quizzes' ? (
          <ClassroomQuizzes courseId={courseId} />
        ) : (
          /* TAB ASSIGNMENTS */
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="bg-white rounded-xl p-5 border border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Danh sách Bài tập & Kết quả Đánh giá</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Nộp bài trước thời hạn để giảng viên phụ trách chấm điểm và nhận xét
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                <ClipboardList className="w-4 h-4" />
              </div>
            </div>

            {assignments.length === 0 ? (
              <div className="bg-white rounded-xl p-10 text-center border border-slate-200">
                <ClipboardList className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <h3 className="text-xs font-semibold text-slate-800">Chưa có bài tập nào</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Giảng viên chưa tạo bài tập nào cho khóa học này.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {assignments.map((assign) => {
                  const sub = assign.userSubmission;
                  const isGraded = sub && sub.status === 'graded';
                  const isSubmitted = sub && (sub.status === 'submitted' || sub.status === 'late');
                  const dueDate = new Date(assign.dueDate);
                  const isPastDue = new Date() > dueDate;

                  return (
                    <div
                      key={assign._id}
                      className="bg-white rounded-xl p-5 border border-slate-200 shadow-subtle space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[11px] font-semibold text-slate-500 uppercase">Bài tập</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded-md font-medium bg-slate-100 text-slate-700">
                              Thang điểm: {assign.maxScore}
                            </span>
                          </div>
                          <h3 className="text-sm font-semibold text-slate-900">{assign.title}</h3>
                        </div>

                        {/* Status Badge */}
                        <div className="shrink-0">
                          {isGraded ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold">
                              <Award className="w-3 h-3 text-emerald-600" />
                              <span>Điểm số: {sub.score}/{assign.maxScore}</span>
                            </span>
                          ) : isSubmitted ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-semibold">
                              <Clock className="w-3 h-3 text-blue-600" />
                              <span>Đã nộp bài (Chờ chấm)</span>
                            </span>
                          ) : isPastDue ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-semibold">
                              <AlertCircle className="w-3 h-3 text-rose-600" />
                              <span>Quá hạn</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                              <Clock className="w-3 h-3 text-amber-600" />
                              <span>Chưa nộp bài</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Description */}
                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                        {assign.description}
                      </div>

                      {/* Feedback from teacher if graded */}
                      {isGraded && (
                        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs">
                          <span className="font-semibold text-emerald-900 block mb-0.5">
                            Nhận xét từ Giảng viên:
                          </span>
                          <p className="text-emerald-800 leading-relaxed">
                            {sub.feedback || 'Bài làm tốt!'}
                          </p>
                        </div>
                      )}

                      {/* Footer Info & Action */}
                      <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-slate-500 flex items-center gap-1 text-[11px]">
                          <Clock className="w-3 h-3 text-slate-400" />
                          Hạn chót: {dueDate.toLocaleDateString('vi-VN')} {dueDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                        </span>

                        {isStudent && (
                          <button
                            onClick={() => openSubmitModal(assign)}
                            disabled={isGraded}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                              isGraded
                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                : isSubmitted
                                ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                                : 'bg-slate-900 hover:bg-slate-800 text-white'
                            }`}
                          >
                            <UploadCloud className="w-3.5 h-3.5" />
                            <span>
                              {isGraded
                                ? 'Đã có điểm'
                                : isSubmitted
                                ? 'Nộp lại bài tập'
                                : 'Nộp bài tập'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Submission Modal Dialog */}
      <Modal
        isOpen={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        title={`Nộp bài tập: ${selectedAssignment?.title}`}
      >
        <form onSubmit={handleSubmissionSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nội dung trả lời bài tập (Text / Ghi chú / Link mã nguồn)
            </label>
            <textarea
              rows={4}
              value={submissionText}
              onChange={(e) => setSubmissionText(e.target.value)}
              placeholder="Nhập nội dung giải pháp hoặc link bài làm của bạn..."
              className="w-full p-2.5 rounded-lg border border-slate-300 focus:outline-hidden focus:border-slate-900 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Đính kèm tệp bài làm (PDF, Word, ZIP, v.v.)
            </label>
            <input
              type="file"
              onChange={(e) => setSubmissionFile(e.target.files[0])}
              className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-800 hover:file:bg-slate-200"
            />
            {selectedAssignment?.userSubmission?.fileName && !submissionFile && (
              <p className="text-[11px] text-slate-500 mt-1">
                Tệp nộp trước đó: <span className="font-semibold">{selectedAssignment.userSubmission.fileName}</span>
              </p>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setSubmitModalOpen(false)}
              className="px-3 py-1.5 rounded-md border border-slate-300 text-slate-700 text-xs font-medium hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-60"
            >
              {submitting ? 'Đang gửi...' : 'Xác nhận Nộp bài'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Certificate Modal */}
      <CertificateModal
        isOpen={certModalOpen}
        onClose={() => setCertModalOpen(false)}
        studentName={user?.name}
        courseTitle={course?.title}
        teacherName={course?.teacher?.name}
        completedDate={enrollment?.updatedAt}
        enrollmentId={enrollment?._id}
      />
    </div>
  );
};

export default ClassroomPage;
