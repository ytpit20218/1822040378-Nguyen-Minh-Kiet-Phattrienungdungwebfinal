import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import TeacherQuizManager from '../components/TeacherQuizManager';
import TeacherGradebook from '../components/TeacherGradebook';
import {
  ClipboardList,
  Plus,
  Clock,
  Award,
  Users,
  CheckCircle2,
  AlertCircle,
  FileText,
  Download,
  ExternalLink,
  Edit,
  Trash2,
  Send,
  HelpCircle,
  Table
} from 'lucide-react';

const TeacherAssignmentsPage = () => {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [activeTab, setActiveTab] = useState('assignments'); // 'assignments' | 'quizzes' | 'gradebook'
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create Assignment Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newAssignment, setNewAssignment] = useState({
    courseId: '',
    title: '',
    description: '',
    dueDate: '',
    maxScore: 100
  });
  const [creating, setCreating] = useState(false);

  // Submissions Modal
  const [submissionsModalOpen, setSubmissionsModalOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  // Grade Modal
  const [gradeModalOpen, setGradeModalOpen] = useState(false);
  const [gradingSubmission, setGradingSubmission] = useState(null);
  const [scoreInput, setScoreInput] = useState('');
  const [feedbackInput, setFeedbackInput] = useState('');
  const [savingGrade, setSavingGrade] = useState(false);

  useEffect(() => {
    fetchTeacherCourses();
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      fetchCourseAssignments(selectedCourseId);
    }
  }, [selectedCourseId]);

  const fetchTeacherCourses = async () => {
    try {
      const res = await api.get('/courses/teacher/my-courses');
      if (res.data.success) {
        setCourses(res.data.courses);
        if (res.data.courses.length > 0) {
          setSelectedCourseId(res.data.courses[0]._id);
          setNewAssignment((prev) => ({ ...prev, courseId: res.data.courses[0]._id }));
        }
      }
    } catch (err) {
      error('Lỗi khi tải danh sách khóa học của bạn');
    } finally {
      setLoading(false);
    }
  };

  const fetchCourseAssignments = async (courseId) => {
    try {
      const res = await api.get(`/assignments/course/${courseId}`);
      if (res.data.success) {
        setAssignments(res.data.assignments);
      }
    } catch (err) {
      error('Lỗi khi tải danh sách bài tập');
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!newAssignment.courseId || !newAssignment.title || !newAssignment.description || !newAssignment.dueDate) {
      error('Vui lòng điền đầy đủ tiêu đề, mô tả và hạn nộp');
      return;
    }

    setCreating(true);
    try {
      const res = await api.post('/assignments', newAssignment);
      if (res.data.success) {
        success('Tạo bài tập mới thành công!');
        setCreateModalOpen(false);
        fetchCourseAssignments(selectedCourseId);
        setNewAssignment({
          courseId: selectedCourseId,
          title: '',
          description: '',
          dueDate: '',
          maxScore: 100
        });
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi tạo bài tập');
    } finally {
      setCreating(false);
    }
  };

  const handleViewSubmissions = async (assign) => {
    setSelectedAssignment(assign);
    setSubmissionsModalOpen(true);
    setLoadingSubmissions(true);
    try {
      const res = await api.get(`/submissions/assignment/${assign._id}`);
      if (res.data.success) {
        setSubmissions(res.data.submissions);
      }
    } catch (err) {
      error('Không thể tải danh sách bài nộp');
    } finally {
      setLoadingSubmissions(false);
    }
  };

  const openGradeModal = (sub) => {
    setGradingSubmission(sub);
    setScoreInput(sub.score !== undefined ? sub.score : '');
    setFeedbackInput(sub.feedback || '');
    setGradeModalOpen(true);
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    if (scoreInput === '') {
      error('Vui lòng nhập điểm số');
      return;
    }

    setSavingGrade(true);
    try {
      const res = await api.put(`/submissions/${gradingSubmission._id}/grade`, {
        score: Number(scoreInput),
        feedback: feedbackInput
      });

      if (res.data.success) {
        success('Chấm điểm và lưu nhận xét thành công!');
        setGradeModalOpen(false);
        // Refresh submissions
        const subRes = await api.get(`/submissions/assignment/${selectedAssignment._id}`);
        if (subRes.data.success) {
          setSubmissions(subRes.data.submissions);
        }
        // Refresh assignments stats
        fetchCourseAssignments(selectedCourseId);
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi lưu điểm');
    } finally {
      setSavingGrade(false);
    }
  };

  const handleDeleteAssignment = async (assignId, assignTitle) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa bài tập "${assignTitle}"?`)) return;

    try {
      const res = await api.delete(`/assignments/${assignId}`);
      if (res.data.success) {
        success('Đã xóa bài tập');
        setAssignments((prev) => prev.filter((a) => a._id !== assignId));
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi xóa bài tập');
    }
  };

  if (loading) {
    return <LoadingSpinner text="Đang tải dữ liệu bài tập..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Quản lý Học vụ</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Giao Bài tập & Chấm điểm
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Theo dõi các bài nộp của sinh viên, xem file đính kèm và cho điểm kèm nhận xét.
          </p>
        </div>

        {activeTab === 'assignments' && (
          <button
            onClick={() => {
              setNewAssignment((prev) => ({ ...prev, courseId: selectedCourseId }));
              setCreateModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs sm:text-sm transition-colors flex items-center gap-2 self-start md:self-auto shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo Bài tập mới</span>
          </button>
        )}
      </div>

      {/* Course Filter & Mode Tabs Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <label className="text-xs font-bold text-slate-700 shrink-0 uppercase tracking-wider">Chọn Khóa học:</label>
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="w-full max-w-md px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-brand-500"
          >
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex bg-slate-100 rounded-lg p-1 text-xs font-semibold border border-slate-200 self-start lg:self-auto shrink-0">
          <button
            onClick={() => setActiveTab('assignments')}
            className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 ${
              activeTab === 'assignments'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Bài tập ({assignments.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('quizzes')}
            className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 ${
              activeTab === 'quizzes'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Trắc nghiệm</span>
          </button>
          <button
            onClick={() => setActiveTab('gradebook')}
            className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 ${
              activeTab === 'gradebook'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>Bảng điểm &amp; CSV</span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'quizzes' ? (
        <TeacherQuizManager courseId={selectedCourseId} />
      ) : activeTab === 'gradebook' ? (
        <TeacherGradebook courseId={selectedCourseId} />
      ) : (
      <div className="space-y-4">
        {assignments.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
            <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-800">Chưa có bài tập nào cho khóa học này</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Hãy nhấn nút "Tạo Bài tập mới" để giao bài tập cho sinh viên.
            </p>
          </div>
        ) : (
          assignments.map((assign) => {
            const dueDate = new Date(assign.dueDate);
            const isPastDue = new Date() > dueDate;

            return (
              <div
                key={assign._id}
                className="bg-white rounded-xl p-6 border border-slate-200 space-y-4 hover:border-slate-300 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Bài tập</span>
                      <span className="text-xs px-2 py-0.5 rounded-md font-semibold bg-slate-100 text-slate-700 border border-slate-200 font-mono">
                        Thang điểm: {assign.maxScore}
                      </span>
                      {isPastDue && (
                        <span className="text-xs px-2 py-0.5 rounded-md font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          Đã hết hạn
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{assign.title}</h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleViewSubmissions(assign)}
                      className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-brand-600 hover:text-white text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-200"
                    >
                      <Users className="w-4 h-4" />
                      <span>Bài nộp ({assign.totalSubmissions || 0})</span>
                    </button>

                    <button
                      onClick={() => handleDeleteAssignment(assign._id, assign.title)}
                      className="p-2 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Xóa bài tập"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                  {assign.description}
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1 font-medium">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      Hạn nộp: {dueDate.toLocaleDateString('vi-VN')} {dueDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 font-semibold font-mono">
                    <span className="text-emerald-700">
                      Đã chấm: {assign.gradedSubmissions || 0}/{assign.totalSubmissions || 0}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
      )}

      {/* Create Assignment Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Tạo Bài tập Mới"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateAssignment} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Khóa học áp dụng *
            </label>
            <select
              value={newAssignment.courseId}
              onChange={(e) => setNewAssignment({ ...newAssignment, courseId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500 bg-white"
              required
            >
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Tiêu đề bài tập *
            </label>
            <input
              type="text"
              value={newAssignment.title}
              onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
              placeholder="Ví dụ: Bài tập 1: Xây dựng API Xác thực JWT"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Hạn chót nộp bài (Due Date) *
              </label>
              <input
                type="datetime-local"
                value={newAssignment.dueDate}
                onChange={(e) => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500 bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Thang điểm tối đa
              </label>
              <input
                type="number"
                min="1"
                max="1000"
                value={newAssignment.maxScore}
                onChange={(e) => setNewAssignment({ ...newAssignment, maxScore: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Yêu cầu đề bài chi tiết *
            </label>
            <textarea
              rows={5}
              value={newAssignment.description}
              onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
              placeholder="Mô tả cụ thể yêu cầu của bài tập, tiêu chí chấm điểm..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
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
              {creating ? 'Đang tạo...' : 'Tạo Bài tập'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Submissions List Modal */}
      <Modal
        isOpen={submissionsModalOpen}
        onClose={() => setSubmissionsModalOpen(false)}
        title={`Danh sách Bài nộp: ${selectedAssignment?.title}`}
        maxWidth="max-w-3xl"
      >
        {loadingSubmissions ? (
          <LoadingSpinner text="Đang tải danh sách bài nộp..." />
        ) : submissions.length === 0 ? (
          <div className="py-8 text-center text-slate-500 text-xs">
            Chưa có sinh viên nào nộp bài tập này.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
            {submissions.map((sub) => {
              const isGraded = sub.status === 'graded';
              return (
                <div key={sub._id} className="py-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center font-bold text-xs border border-slate-200">
                        {sub.student?.avatar ? (
                          <img src={sub.student.avatar} alt={sub.student.name} className="w-full h-full object-cover" />
                        ) : (
                          sub.student?.name?.charAt(0) || 'S'
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-xs">{sub.student?.name}</h4>
                        <p className="text-[11px] text-slate-400">{sub.student?.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {isGraded ? (
                        <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold flex items-center gap-1 font-mono">
                          <Award className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{sub.score}/{selectedAssignment?.maxScore || 100} đ</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          <span>Chưa chấm</span>
                        </span>
                      )}

                      <button
                        onClick={() => openGradeModal(sub)}
                        className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs transition-colors flex items-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>{isGraded ? 'Sửa điểm' : 'Chấm điểm'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Submission Content Text */}
                  {sub.submissionText && (
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700 whitespace-pre-line">
                      {sub.submissionText}
                    </div>
                  )}

                  {/* Attached File if any */}
                  {sub.fileUrl && (
                    <div className="flex items-center gap-2">
                      <a
                        href={sub.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium border border-slate-200 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-rose-600" />
                        <span>{sub.fileName || 'Xem tệp bài nộp'}</span>
                        <Download className="w-3 h-3 text-slate-400" />
                      </a>
                    </div>
                  )}

                  {/* Feedback display */}
                  {sub.feedback && (
                    <p className="text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-md border border-slate-200">
                      <span className="font-semibold text-slate-800">Nhận xét giảng viên:</span> {sub.feedback}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Modal>

      {/* Grade Submission Modal */}
      <Modal
        isOpen={gradeModalOpen}
        onClose={() => setGradeModalOpen(false)}
        title={`Chấm bài cho sinh viên: ${gradingSubmission?.student?.name}`}
      >
        <form onSubmit={handleSaveGrade} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Điểm số (Thang điểm tối đa: {selectedAssignment?.maxScore || 100}) *
            </label>
            <input
              type="number"
              min="0"
              max={selectedAssignment?.maxScore || 100}
              value={scoreInput}
              onChange={(e) => setScoreInput(e.target.value)}
              placeholder="Ví dụ: 95"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-xs font-bold focus:outline-hidden focus:border-brand-500 font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Nhận xét / Đánh giá của Giảng viên
            </label>
            <textarea
              rows={4}
              value={feedbackInput}
              onChange={(e) => setFeedbackInput(e.target.value)}
              placeholder="Nhập nhận xét chi tiết giúp sinh viên tiến bộ..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setGradeModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={savingGrade}
              className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-60 transition-colors"
            >
              {savingGrade ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Lưu Điểm & Nhận xét</span>
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TeacherAssignmentsPage;
