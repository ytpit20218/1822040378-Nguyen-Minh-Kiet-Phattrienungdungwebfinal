import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from './Modal';
import LoadingSpinner from './LoadingSpinner';
import { HelpCircle, Plus, Trash2, Users, Clock, Award, CheckCircle2 } from 'lucide-react';

const emptyQuestion = () => ({
  questionText: '',
  options: ['', '', '', ''],
  correctOptionIndex: 0,
  explanation: ''
});

const TeacherQuizManager = ({ courseId }) => {
  const { success, error } = useToast();

  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create Quiz Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(15);
  const [questions, setQuestions] = useState([emptyQuestion()]);
  const [saving, setSaving] = useState(false);

  // Attempts Modal
  const [attemptsOpen, setAttemptsOpen] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [loadingAttempts, setLoadingAttempts] = useState(false);

  useEffect(() => {
    if (courseId) {
      fetchQuizzes();
    }
  }, [courseId]);

  const fetchQuizzes = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/quizzes/course/${courseId}`);
      if (res.data.success) {
        setQuizzes(res.data.quizzes);
      }
    } catch (err) {
      error('Lỗi khi tải danh sách bài trắc nghiệm');
    } finally {
      setLoading(false);
    }
  };

  const updateQuestionField = (qIdx, field, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === qIdx ? { ...q, [field]: value } : q))
    );
  };

  const updateOptionText = (qIdx, optIdx, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q;
        const nextOpts = [...q.options];
        nextOpts[optIdx] = value;
        return { ...q, options: nextOpts };
      })
    );
  };

  const addQuestion = () => setQuestions((prev) => [...prev, emptyQuestion()]);

  const removeQuestion = (qIdx) => {
    if (questions.length <= 1) return;
    setQuestions((prev) => prev.filter((_, i) => i !== qIdx));
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      error('Vui lòng nhập tiêu đề bài kiểm tra');
      return;
    }

    const validQuestions = questions.filter(
      (q) => q.questionText.trim() && q.options.every((o) => o.trim())
    );
    if (validQuestions.length === 0) {
      error('Vui lòng điền đầy đủ nội dung câu hỏi và cả 4 phương án trả lời');
      return;
    }

    setSaving(true);
    try {
      const res = await api.post('/quizzes', {
        courseId,
        title: title.trim(),
        description: description.trim(),
        timeLimitMinutes: Number(timeLimitMinutes) || 15,
        questions: validQuestions
      });
      if (res.data.success) {
        success('Tạo bài kiểm tra trắc nghiệm thành công!');
        setCreateOpen(false);
        setTitle('');
        setDescription('');
        setTimeLimitMinutes(15);
        setQuestions([emptyQuestion()]);
        fetchQuizzes();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi tạo bài trắc nghiệm');
    } finally {
      setSaving(false);
    }
  };

  const handleViewAttempts = async (quiz) => {
    setSelectedQuiz(quiz);
    setAttemptsOpen(true);
    setLoadingAttempts(true);
    try {
      const res = await api.get(`/quizzes/${quiz._id}/attempts`);
      if (res.data.success) {
        setAttempts(res.data.attempts);
      }
    } catch (err) {
      error('Không thể tải kết quả làm bài');
    } finally {
      setLoadingAttempts(false);
    }
  };

  const handleDeleteQuiz = async (quizId, quizTitle) => {
    if (!window.confirm(`Xóa bài kiểm tra trắc nghiệm "${quizTitle}"?`)) return;
    try {
      const res = await api.delete(`/quizzes/${quizId}`);
      if (res.data.success) {
        success('Đã xóa bài kiểm tra');
        setQuizzes((prev) => prev.filter((q) => q._id !== quizId));
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi xóa bài kiểm tra');
    }
  };

  if (loading) return <LoadingSpinner text="Đang tải danh sách trắc nghiệm..." />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Ngân hàng Bài kiểm tra Trắc nghiệm ({quizzes.length})</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tạo đề trắc nghiệm tự chấm điểm và xem thống kê kết quả làm bài của sinh viên.
          </p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="px-3.5 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tạo Bài Trắc nghiệm</span>
        </button>
      </div>

      {quizzes.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
          <HelpCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">Chưa có bài trắc nghiệm nào cho khóa học này</h3>
          <p className="text-xs text-slate-500 mt-1">
            Nhấn "Tạo Bài Trắc nghiệm" để thiết lập bộ câu hỏi tự chấm điểm.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {quizzes.map((quiz) => (
            <div
              key={quiz._id}
              className="bg-white rounded-xl p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-brand-600 uppercase tracking-wider">Trắc nghiệm</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 font-semibold font-mono">
                    {quiz.questions?.length || 0} câu hỏi
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 font-semibold flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {quiz.timeLimitMinutes || 15} phút
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900">{quiz.title}</h3>
                {quiz.description && <p className="text-xs text-slate-500">{quiz.description}</p>}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleViewAttempts(quiz)}
                  className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-brand-600 hover:text-white text-slate-800 text-xs font-semibold flex items-center gap-1.5 border border-slate-200 transition-colors"
                >
                  <Users className="w-4 h-4" />
                  <span>Lượt làm ({quiz.attemptsCount || 0})</span>
                </button>
                <button
                  onClick={() => handleDeleteQuiz(quiz._id, quiz.title)}
                  className="p-2 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Xóa bài kiểm tra"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Quiz Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Tạo Bài kiểm tra Trắc nghiệm Mới"
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleCreateQuiz} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Tiêu đề bài kiểm tra *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Kiểm tra giữa kỳ MERN Stack"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-brand-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Thời gian (Phút)
              </label>
              <input
                type="number"
                min="1"
                max="180"
                value={timeLimitMinutes}
                onChange={(e) => setTimeLimitMinutes(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Mô tả ngắn
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Nội dung kiến thức kiểm tra..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="space-y-4 pt-2 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Danh sách Câu hỏi ({questions.length})
              </span>
              <button
                type="button"
                onClick={addQuestion}
                className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm câu hỏi
              </button>
            </div>

            {questions.map((q, qIdx) => (
              <div key={qIdx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-brand-600">Câu hỏi {qIdx + 1}</span>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(qIdx)}
                      className="text-rose-600 hover:text-rose-700 text-xs font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Xóa
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={q.questionText}
                  onChange={(e) => updateQuestionField(qIdx, 'questionText', e.target.value)}
                  placeholder="Nhập nội dung câu hỏi..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium focus:outline-none focus:border-brand-500"
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct-${qIdx}`}
                        checked={q.correctOptionIndex === oIdx}
                        onChange={() => updateQuestionField(qIdx, 'correctOptionIndex', oIdx)}
                        title="Chọn làm đáp án đúng"
                        className="accent-brand-600"
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => updateOptionText(qIdx, oIdx, e.target.value)}
                        placeholder={`Đáp án ${String.fromCharCode(65 + oIdx)}`}
                        className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs bg-white focus:outline-none focus:border-brand-500 ${
                          q.correctOptionIndex === oIdx ? 'border-emerald-400 bg-emerald-50/30' : 'border-slate-200'
                        }`}
                        required
                      />
                    </div>
                  ))}
                </div>

                <input
                  type="text"
                  value={q.explanation}
                  onChange={(e) => updateQuestionField(qIdx, 'explanation', e.target.value)}
                  placeholder="Giải thích đáp án đúng (tùy chọn)..."
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-600 focus:outline-none focus:border-brand-500"
                />
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold disabled:opacity-60"
            >
              {saving ? 'Đang lưu...' : 'Tạo Bài kiểm tra'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Attempts Modal */}
      <Modal
        isOpen={attemptsOpen}
        onClose={() => setAttemptsOpen(false)}
        title={`Kết quả làm bài: ${selectedQuiz?.title}`}
        maxWidth="max-w-2xl"
      >
        {loadingAttempts ? (
          <LoadingSpinner text="Đang tải kết quả..." />
        ) : attempts.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            Chưa có sinh viên nào làm bài kiểm tra này.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
            {attempts.map((att) => (
              <div key={att._id} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center font-bold text-slate-700">
                    {att.student?.avatar ? (
                      <img src={att.student.avatar} alt={att.student.name} className="w-full h-full object-cover" />
                    ) : (
                      att.student?.name?.charAt(0) || 'S'
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">{att.student?.name}</p>
                    <p className="text-[11px] text-slate-400">{att.student?.email}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold font-mono">
                    <Award className="w-3.5 h-3.5 text-emerald-600" />
                    {att.score}/100 ({att.correctCount}/{att.totalQuestions})
                  </span>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {new Date(att.submittedAt).toLocaleString('vi-VN')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default TeacherQuizManager;
