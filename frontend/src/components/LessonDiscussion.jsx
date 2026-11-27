import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { MessageSquare, Send, Trash2, Reply, GraduationCap, ShieldCheck } from 'lucide-react';

const LessonDiscussion = ({ courseId, materialId, lessonTitle }) => {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newContent, setNewContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [replyingId, setReplyingId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  useEffect(() => {
    if (courseId && materialId) {
      fetchDiscussions();
    }
  }, [courseId, materialId]);

  const fetchDiscussions = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/discussions/course/${courseId}`, {
        params: { materialId }
      });
      if (res.data.success) {
        setDiscussions(res.data.discussions);
      }
    } catch (err) {
      console.error('Error loading discussions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newContent.trim()) return;

    setSubmitting(true);
    try {
      const res = await api.post('/discussions', {
        courseId,
        materialId,
        content: newContent.trim()
      });
      if (res.data.success) {
        setDiscussions((prev) => [res.data.discussion, ...prev]);
        setNewContent('');
        success('Đã đăng câu hỏi thảo luận!');
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi đăng câu hỏi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReplySubmit = async (e, discussionId) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    setSendingReply(true);
    try {
      const res = await api.post(`/discussions/${discussionId}/reply`, {
        content: replyText.trim()
      });
      if (res.data.success) {
        setDiscussions((prev) =>
          prev.map((d) => (d._id === discussionId ? res.data.discussion : d))
        );
        setReplyText('');
        setReplyingId(null);
        success('Đã gửi phản hồi!');
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi gửi phản hồi');
    } finally {
      setSendingReply(false);
    }
  };

  const handleDelete = async (discussionId) => {
    if (!window.confirm('Bạn có chắc muốn xóa câu hỏi thảo luận này?')) return;
    try {
      const res = await api.delete(`/discussions/${discussionId}`);
      if (res.data.success) {
        setDiscussions((prev) => prev.filter((d) => d._id !== discussionId));
        success('Đã xóa thảo luận');
      }
    } catch (err) {
      error(err.response?.data?.message || 'Không thể xóa thảo luận');
    }
  };

  const renderRoleTag = (role) => {
    if (role === 'teacher') {
      return (
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200 text-[10px] font-semibold">
          <GraduationCap className="w-3 h-3" />
          Giảng viên
        </span>
      );
    }
    if (role === 'admin') {
      return (
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-semibold">
          <ShieldCheck className="w-3 h-3" />
          Quản trị viên
        </span>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-brand-600" />
            <span>Hỏi đáp &amp; Thảo luận Bài giảng ({discussions.length})</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Đặt câu hỏi trực tiếp cho giảng viên và trao đổi cùng các học viên về bài: <span className="font-medium text-slate-700">{lessonTitle}</span>
          </p>
        </div>
      </div>

      {/* New Question Form */}
      <form onSubmit={handleCreatePost} className="space-y-2.5">
        <textarea
          rows={2}
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          placeholder="Nhập câu hỏi hoặc thắc mắc của bạn về nội dung bài học này..."
          className="w-full p-3 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-brand-500 resize-none"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting || !newContent.trim()}
            className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{submitting ? 'Đang gửi...' : 'Đăng câu hỏi'}</span>
          </button>
        </div>
      </form>

      {/* Discussion Threads */}
      {loading ? (
        <p className="text-xs text-slate-400 text-center py-4">Đang tải thảo luận...</p>
      ) : discussions.length === 0 ? (
        <div className="text-center py-6 bg-slate-50 rounded-lg border border-slate-100">
          <p className="text-xs text-slate-500">Chưa có câu hỏi nào cho bài giảng này. Hãy là người đầu tiên đặt câu hỏi!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {discussions.map((post) => {
            const canDelete =
              post.author?._id === user?._id || user?.role === 'teacher' || user?.role === 'admin';

            return (
              <div key={post._id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 space-y-3">
                {/* Author Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center font-bold text-[11px] text-slate-700 shrink-0">
                      {post.author?.avatar ? (
                        <img src={post.author.avatar} alt={post.author.name} className="w-full h-full object-cover" />
                      ) : (
                        post.author?.name?.charAt(0) || 'U'
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-900">{post.author?.name}</span>
                        {renderRoleTag(post.author?.role)}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {new Date(post.createdAt).toLocaleString('vi-VN')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setReplyingId(replyingId === post._id ? null : post._id)}
                      className="px-2 py-1 rounded-md text-[11px] font-semibold text-slate-600 hover:bg-slate-200/70 flex items-center gap-1 transition-colors"
                    >
                      <Reply className="w-3 h-3" />
                      <span>Trả lời</span>
                    </button>
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(post._id)}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Xóa thảo luận"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Question Content */}
                <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-line pl-9">
                  {post.content}
                </p>

                {/* Replies */}
                {post.replies?.length > 0 && (
                  <div className="pl-9 space-y-2.5 pt-2 border-t border-slate-200/70">
                    {post.replies.map((rep) => (
                      <div
                        key={rep._id}
                        className={`p-3 rounded-lg border text-xs space-y-1 ${
                          rep.author?.role === 'teacher' || rep.author?.role === 'admin'
                            ? 'bg-brand-50/40 border-brand-200/80'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{rep.author?.name}</span>
                          {renderRoleTag(rep.author?.role)}
                          <span className="text-[10px] text-slate-400 ml-auto">
                            {new Date(rep.createdAt).toLocaleString('vi-VN')}
                          </span>
                        </div>
                        <p className="text-slate-700 leading-relaxed whitespace-pre-line">{rep.content}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Inline Reply Input */}
                {replyingId === post._id && (
                  <form onSubmit={(e) => handleReplySubmit(e, post._id)} className="pl-9 flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Nhập câu trả lời của bạn..."
                      className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-brand-500 bg-white"
                      autoFocus
                    />
                    <button
                      type="submit"
                      disabled={sendingReply || !replyText.trim()}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-50"
                    >
                      Gửi
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LessonDiscussion;
