import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from './LoadingSpinner';
import { Download, Table, Users } from 'lucide-react';

const TeacherGradebook = ({ courseId }) => {
  const { success, error } = useToast();
  const [gradebook, setGradebook] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (courseId) {
      fetchGradebook();
    }
  }, [courseId]);

  const fetchGradebook = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/gradebook/course/${courseId}`);
      if (res.data.success) {
        setGradebook(res.data);
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi tải bảng điểm lớp học');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!gradebook || gradebook.rows.length === 0) {
      error('Chưa có dữ liệu sinh viên để xuất');
      return;
    }

    const escapeCsv = (val) => {
      const str = String(val ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = [
      'Họ và Tên',
      'Email',
      'Tiến độ bài học (%)',
      ...gradebook.assignments.map((a, i) => `Bài tập ${i + 1}: ${a.title}`),
      ...gradebook.quizzes.map((q, i) => `Trắc nghiệm ${i + 1}: ${q.title}`),
      'Điểm Trung bình'
    ];

    const dataRows = gradebook.rows.map((row) => [
      row.student.name,
      row.student.email,
      `${row.progress}%`,
      ...row.assignmentScores.map((a) =>
        a.score !== null ? a.score : a.status === 'submitted' ? 'Chờ chấm' : 'Chưa nộp'
      ),
      ...row.quizScores.map((q) => (q.score !== null ? q.score : 'Chưa làm')),
      row.averageScore !== null ? row.averageScore : '—'
    ]);

    const csvContent =
      '\uFEFF' +
      [headers.map(escapeCsv).join(','), ...dataRows.map((r) => r.map(escapeCsv).join(','))].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `BangDiem_${courseId.slice(-6)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    success('Đã xuất file bảng điểm (.csv) thành công!');
  };

  if (loading) return <LoadingSpinner text="Đang tổng hợp bảng điểm lớp học..." />;

  if (!gradebook) return null;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Table className="w-4 h-4 text-brand-600" />
            <span>Bảng điểm Tổng hợp Lớp học ({gradebook.rows.length} sinh viên)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tổng hợp tiến độ học tập, điểm bài tập tự luận và điểm trắc nghiệm của toàn bộ sinh viên trong lớp.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Xuất file CSV (.csv)</span>
        </button>
      </div>

      {gradebook.rows.length === 0 ? (
        <div className="p-12 text-center">
          <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-xs text-slate-500">Chưa có sinh viên nào ghi danh vào khóa học này.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4 sticky left-0 bg-slate-50">Sinh viên</th>
                <th className="py-3 px-4 text-center">Tiến độ</th>
                {gradebook.assignments.map((a, idx) => (
                  <th key={a._id} className="py-3 px-4 text-center max-w-[160px]" title={a.title}>
                    <span className="block truncate">BT {idx + 1}</span>
                  </th>
                ))}
                {gradebook.quizzes.map((q, idx) => (
                  <th key={q._id} className="py-3 px-4 text-center max-w-[160px]" title={q.title}>
                    <span className="block truncate">Quiz {idx + 1}</span>
                  </th>
                ))}
                <th className="py-3 px-4 text-right">Trung bình</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {gradebook.rows.map((row) => (
                <tr key={row.student._id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center font-bold text-slate-700 shrink-0">
                        {row.student.avatar ? (
                          <img src={row.student.avatar} alt={row.student.name} className="w-full h-full object-cover" />
                        ) : (
                          row.student.name?.charAt(0) || 'S'
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{row.student.name}</p>
                        <p className="text-[11px] text-slate-400">{row.student.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-4 text-center font-mono font-semibold text-slate-700">
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[11px] ${
                        row.progress === 100
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {row.progress}%
                    </span>
                  </td>

                  {row.assignmentScores.map((a) => (
                    <td key={a.assignmentId} className="py-3 px-4 text-center font-mono">
                      {a.score !== null ? (
                        <span className="font-bold text-emerald-700">{a.score}</span>
                      ) : a.status === 'submitted' ? (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 font-sans font-semibold">
                          Chờ chấm
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  ))}

                  {row.quizScores.map((q) => (
                    <td key={q.quizId} className="py-3 px-4 text-center font-mono">
                      {q.score !== null ? (
                        <span className="font-bold text-brand-700">{q.score}</span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  ))}

                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                    {row.averageScore !== null ? `${row.averageScore}/100` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TeacherGradebook;
