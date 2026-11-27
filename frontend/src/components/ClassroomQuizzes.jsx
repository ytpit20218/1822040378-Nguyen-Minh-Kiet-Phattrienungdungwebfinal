import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  HelpCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Award,
  Play,
  RotateCcw,
  Send
} from 'lucide-react';

const ClassroomQuizzes = ({ courseId }) => {
  const { isStudent } = useAuth();
  const { success, error } = useToast();

  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active Quiz Taking State
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [timeLeftSec, setTimeLeftSec] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Result Review State
  const [reviewResult, setReviewResult] = useState(null);

  useEffect(() => {
    if (courseId) {
      fetchQuizzes();
    }
  }, [courseId]);

  // Countdown timer
  useEffect(() => {
    if (!activeQuiz || timeLeftSec <= 0) return;

    const timer = setInterval(() => {
      setTimeLeftSec((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitQuiz(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeQuiz, timeLeftSec]);

  const fetchQuizzes = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/quizzes/course/${courseId}`);
      if (res.data.success) {
        setQuizzes(res.data.quizzes);
      }
    } catch (err) {
      console.error('Error fetching quizzes:', err);
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = (quiz) => {
    setReviewResult(null);
    setActiveQuiz(quiz);
    setSelectedAnswers({});
    setTimeLeftSec((quiz.timeLimitMinutes || 15) * 60);
  };

  const openPreviousReview = (quiz) => {
    if (!quiz.myAttempt) return;
    setActiveQuiz(null);
    setReviewResult({
      quizTitle: quiz.title,
      attempt: quiz.myAttempt,
      questions: quiz.questions
    });
  };

  const handleSubmitQuiz = async (isAuto = false) => {
    if (!activeQuiz || submitting) return;

    const answersArray = activeQuiz.questions.map((_, idx) =>
      selectedAnswers[idx] !== undefined ? Number(selectedAnswers[idx]) : -1
    );

    if (!isAuto && answersArray.includes(-1)) {
      const confirmSubmit = window.confirm(
        'Bạn vẫn còn câu hỏi chưa chọn đáp án. Bạn có chắc muốn nộp bài ngay?'
      );
      if (!confirmSubmit) return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/quizzes/${activeQuiz._id}/submit`, {
        answers: answersArray
      });
      if (res.data.success) {
        success(res.data.message);
        setReviewResult({
          quizTitle: activeQuiz.title,
          attempt: res.data.attempt,
          questions: res.data.questionsWithAnswers
        });
        setActiveQuiz(null);
        fetchQuizzes();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi nộp bài trắc nghiệm');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-xs text-slate-500">
        Đang tải danh sách bài kiểm tra trắc nghiệm...
      </div>
    );
  }

  // 1. Active Quiz Runner View
  if (activeQuiz) {
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="bg-slate-900 text-white rounded-xl p-5 flex items-center justify-between gap-4 border border-slate-800 sticky top-16 z-20">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-400">
              Đang làm bài trắc nghiệm
            </span>
            <h2 className="text-base font-bold text-white mt-0.5">{activeQuiz.title}</h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div
              className={`px-3 py-1.5 rounded-lg font-mono text-sm font-bold flex items-center gap-1.5 border ${
                timeLeftSec < 60
                  ? 'bg-rose-950 text-rose-300 border-rose-700'
                  : 'bg-slate-800 text-white border-slate-700'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{formatTimer(timeLeftSec)}</span>
            </div>
            <button
              onClick={() => handleSubmitQuiz(false)}
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Đang chấm...' : 'Nộp bài'}</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {activeQuiz.questions.map((q, qIdx) => (
            <div key={q._id || qIdx} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <p className="text-sm font-bold text-slate-900">
                <span className="text-brand-600 mr-1.5">Câu {qIdx + 1}:</span>
                {q.questionText}
              </p>

              <div className="space-y-2">
                {q.options.map((opt, oIdx) => {
                  const isSelected = selectedAnswers[qIdx] === oIdx;
                  const letter = String.fromCharCode(65 + oIdx);
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => setSelectedAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                      className={`w-full text-left p-3 rounded-lg border text-xs font-medium flex items-center gap-3 transition-colors ${
                        isSelected
                          ? 'bg-brand-50 border-brand-500 text-brand-900 font-semibold'
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-bold shrink-0 ${
                          isSelected
                            ? 'bg-brand-600 text-white'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {letter}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => {
              if (window.confirm('Hủy bỏ lượt làm bài hiện tại?')) setActiveQuiz(null);
            }}
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
          >
            Hủy làm bài
          </button>
          <button
            onClick={() => handleSubmitQuiz(false)}
            disabled={submitting}
            className="px-5 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{submitting ? 'Đang chấm điểm...' : 'Hoàn thành & Chấm điểm ngay'}</span>
          </button>
        </div>
      </div>
    );
  }

  // 2. Result Review View
  if (reviewResult) {
    const { attempt, questions, quizTitle } = reviewResult;
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Kết quả Tự chấm điểm
            </span>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">{quizTitle}</h2>
            <p className="text-xs text-slate-500 mt-1">
              Trả lời đúng <strong>{attempt.correctCount}/{attempt.totalQuestions}</strong> câu hỏi • Nộp lúc{' '}
              {new Date(attempt.submittedAt).toLocaleString('vi-VN')}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
              <span className="text-[10px] font-bold uppercase text-emerald-700 block">Điểm số</span>
              <span className="text-2xl font-extrabold text-emerald-800 font-mono">{attempt.score}/100</span>
            </div>
            <button
              onClick={() => setReviewResult(null)}
              className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
            >
              Quay lại
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {questions.map((q, qIdx) => {
            const studentAns = attempt.answers?.[qIdx];
            const isCorrect = Number(studentAns) === Number(q.correctOptionIndex);

            return (
              <div
                key={q._id || qIdx}
                className={`bg-white rounded-xl border p-5 space-y-3 ${
                  isCorrect ? 'border-emerald-200' : 'border-rose-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-bold text-slate-900">
                    <span className="text-slate-500 mr-1.5">Câu {qIdx + 1}:</span>
                    {q.questionText}
                  </p>
                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Đúng
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-semibold shrink-0">
                      <XCircle className="w-3.5 h-3.5" /> Sai
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  {q.options.map((opt, oIdx) => {
                    const isRightOpt = oIdx === q.correctOptionIndex;
                    const isChosenOpt = oIdx === studentAns;
                    let cls = 'bg-white border-slate-200 text-slate-600';
                    if (isRightOpt) cls = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold';
                    else if (isChosenOpt && !isRightOpt) cls = 'bg-rose-50 border-rose-300 text-rose-900 font-semibold';

                    return (
                      <div key={oIdx} className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${cls}`}>
                        <span>
                          <strong>{String.fromCharCode(65 + oIdx)}.</strong> {opt}
                        </span>
                        {isRightOpt && <span className="text-[10px] font-bold text-emerald-700">Đáp án đúng</span>}
                        {isChosenOpt && !isRightOpt && <span className="text-[10px] font-bold text-rose-700">Bạn chọn</span>}
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                    <strong className="text-slate-900">Giải thích:</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 3. Quiz List View
  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="bg-white rounded-xl p-5 border border-slate-200 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">Bài kiểm tra Trắc nghiệm Tự chấm điểm</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Làm bài kiểm tra trực tuyến có đếm ngược thời gian và xem đáp án giải thích ngay sau khi nộp.
          </p>
        </div>
        <div className="w-9 h-9 rounded-lg bg-brand-50 text-brand-600 border border-brand-200 flex items-center justify-center">
          <HelpCircle className="w-5 h-5" />
        </div>
      </div>

      {quizzes.length === 0 ? (
        <div className="bg-white rounded-xl p-10 text-center border border-slate-200">
          <HelpCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-slate-800">Chưa có bài trắc nghiệm nào</h3>
          <p className="text-xs text-slate-500 mt-1">Giảng viên chưa tạo bài kiểm tra trắc nghiệm cho khóa học này.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {quizzes.map((quiz) => (
            <div
              key={quiz._id}
              className="bg-white rounded-xl p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold text-brand-600 uppercase tracking-wider">Trắc nghiệm</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                    {quiz.questions?.length || 0} câu hỏi
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold border border-slate-200 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {quiz.timeLimitMinutes || 15} phút
                  </span>
                  {quiz.myAttempt && (
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold border border-emerald-200 flex items-center gap-1 font-mono">
                      <Award className="w-3 h-3" /> Điểm: {quiz.myAttempt.score}/100
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-slate-900">{quiz.title}</h3>
                {quiz.description && <p className="text-xs text-slate-500">{quiz.description}</p>}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {quiz.myAttempt && (
                  <button
                    onClick={() => openPreviousReview(quiz)}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                  >
                    Xem đáp án
                  </button>
                )}

                {isStudent && (
                  <button
                    onClick={() => startQuiz(quiz)}
                    className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    {quiz.myAttempt ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Làm lại</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Bắt đầu làm bài</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ClassroomQuizzes;
