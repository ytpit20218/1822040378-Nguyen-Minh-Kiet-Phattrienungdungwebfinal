import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Edit,
  FileText,
  Video,
  BookMarked,
  Clock,
  ExternalLink
} from 'lucide-react';

const TeacherCourseEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [course, setCourse] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingCourse, setSavingCourse] = useState(false);

  // Material Modal
  const [materialModalOpen, setMaterialModalOpen] = useState(false);
  const [editingMaterialId, setEditingMaterialId] = useState(null);
  const [materialData, setMaterialData] = useState({
    title: '',
    description: '',
    type: 'pdf',
    url: '',
    fileUrl: '',
    content: '',
    durationMinutes: 15
  });
  const [uploadingFile, setUploadingFile] = useState(false);
  const [savingMaterial, setSavingMaterial] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [courseRes, catRes] = await Promise.all([
        api.get(`/courses/${id}`),
        api.get('/categories')
      ]);

      if (courseRes.data.success) {
        setCourse(courseRes.data.course);
      }
      if (catRes.data.success) {
        setCategories(catRes.data.categories);
      }
    } catch (err) {
      console.error(err);
      error('Lỗi khi tải thông tin khóa học');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCourseDetails = async (e) => {
    e.preventDefault();
    setSavingCourse(true);
    try {
      const res = await api.put(`/courses/${id}`, {
        title: course.title,
        description: course.description,
        shortDescription: course.shortDescription,
        category: course.category?._id || course.category,
        level: course.level,
        thumbnail: course.thumbnail,
        status: course.status
      });

      if (res.data.success) {
        success('Cập nhật thông tin chung khóa học thành công!');
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi lưu thông tin khóa học');
    } finally {
      setSavingCourse(false);
    }
  };

  const openAddMaterialModal = () => {
    setEditingMaterialId(null);
    setMaterialData({
      title: '',
      description: '',
      type: 'pdf',
      url: '',
      fileUrl: '',
      content: '',
      durationMinutes: 15
    });
    setMaterialModalOpen(true);
  };

  const openEditMaterialModal = (mat) => {
    setEditingMaterialId(mat._id);
    setMaterialData({
      title: mat.title || '',
      description: mat.description || '',
      type: mat.type || 'pdf',
      url: mat.url || '',
      fileUrl: mat.fileUrl || '',
      content: mat.content || '',
      durationMinutes: mat.durationMinutes || 15
    });
    setMaterialModalOpen(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingFile(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        setMaterialData((prev) => ({ ...prev, fileUrl: res.data.url }));
        success(`Đã tải lên tệp: ${file.name}`);
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi tải lên tệp');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSaveMaterial = async (e) => {
    e.preventDefault();
    if (!materialData.title || !materialData.type) {
      error('Vui lòng nhập tiêu đề bài giảng và loại tài liệu');
      return;
    }

    setSavingMaterial(true);
    try {
      let res;
      if (editingMaterialId) {
        res = await api.put(`/courses/${id}/materials/${editingMaterialId}`, materialData);
      } else {
        res = await api.post(`/courses/${id}/materials`, materialData);
      }

      if (res.data.success) {
        success(editingMaterialId ? 'Đã cập nhật bài học' : 'Đã thêm bài học mới');
        setCourse((prev) => ({ ...prev, materials: res.data.materials }));
        setMaterialModalOpen(false);
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi lưu bài giảng');
    } finally {
      setSavingMaterial(false);
    }
  };

  const handleDeleteMaterial = async (matId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa bài học này khỏi giáo trình?')) return;

    try {
      const res = await api.delete(`/courses/${id}/materials/${matId}`);
      if (res.data.success) {
        success('Đã xóa bài học thành công');
        setCourse((prev) => ({ ...prev, materials: res.data.materials }));
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi xóa bài học');
    }
  };

  if (loading) {
    return <LoadingSpinner text="Đang tải thông tin biên soạn..." />;
  }

  if (!course) {
    return (
      <div className="max-w-4xl mx-auto py-20 text-center">
        <h2 className="text-xl font-bold">Không tìm thấy khóa học</h2>
        <Link to="/teacher/dashboard" className="mt-4 inline-block text-brand-600 text-sm font-semibold">
          Quay lại Bàn làm việc
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/teacher/dashboard"
            className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">Biên soạn Khóa học</span>
            <h1 className="text-2xl font-bold text-slate-900 leading-snug">{course.title}</h1>
          </div>
        </div>

        <Link
          to={`/classroom/${course._id}`}
          className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-2 transition-colors"
        >
          <ExternalLink className="w-4 h-4 text-brand-600" />
          <span>Xem phòng học</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: General Information (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <h2 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-3 uppercase tracking-wider">
            Thông tin Tổng quan Khóa học
          </h2>

          <form onSubmit={handleUpdateCourseDetails} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Tên Khóa học *
              </label>
              <input
                type="text"
                value={course.title}
                onChange={(e) => setCourse({ ...course, title: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Danh mục
                </label>
                <select
                  value={course.category?._id || course.category}
                  onChange={(e) => setCourse({ ...course, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500 bg-white"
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
                  value={course.level}
                  onChange={(e) => setCourse({ ...course, level: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500 bg-white"
                >
                  <option value="Beginner">Cơ bản</option>
                  <option value="Intermediate">Trung cấp</option>
                  <option value="Advanced">Nâng cao</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Trạng thái
                </label>
                <select
                  value={course.status}
                  onChange={(e) => setCourse({ ...course, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500 bg-white"
                >
                  <option value="published">Công khai (Mở ghi danh)</option>
                  <option value="draft">Bản nháp (Ẩn)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Ảnh Thumbnail (URL)
                </label>
                <input
                  type="text"
                  value={course.thumbnail}
                  onChange={(e) => setCourse({ ...course, thumbnail: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Mô tả ngắn
              </label>
              <input
                type="text"
                value={course.shortDescription || ''}
                onChange={(e) => setCourse({ ...course, shortDescription: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Mô tả chi tiết *
              </label>
              <textarea
                rows={5}
                value={course.description}
                onChange={(e) => setCourse({ ...course, description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={savingCourse}
              className="w-full py-2.5 px-4 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{savingCourse ? 'Đang lưu...' : 'Lưu Thông tin Khóa học'}</span>
            </button>
          </form>
        </div>

        {/* Right Column: Lessons / Materials Manager (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Tài liệu & Bài giảng Khóa học ({course.materials?.length || 0})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Thêm tài liệu PDF, video bài giảng hoặc bài đọc vào khóa học.
              </p>
            </div>
            <button
              onClick={openAddMaterialModal}
              className="px-3.5 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Bài giảng</span>
            </button>
          </div>

          <div className="space-y-3">
            {course.materials?.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-xs">
                Chưa có bài giảng nào. Nhấn "+ Thêm Bài giảng" để bắt đầu soạn giáo trình.
              </div>
            ) : (
              course.materials?.map((mat, idx) => (
                <div
                  key={mat._id || idx}
                  className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                      {mat.type === 'pdf' && <FileText className="w-4 h-4 text-rose-600" />}
                      {mat.type === 'video' && <Video className="w-4 h-4 text-blue-600" />}
                      {mat.type === 'reading' && <BookMarked className="w-4 h-4 text-emerald-600" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Bài {idx + 1}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-slate-200 text-slate-700">
                          {mat.type.toUpperCase()}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 truncate">{mat.title}</h4>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 font-mono">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {mat.durationMinutes || 15} phút
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => openEditMaterialModal(mat)}
                      className="p-2 rounded-lg text-slate-600 hover:bg-slate-200/70 transition-colors"
                      title="Chỉnh sửa bài học"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteMaterial(mat._id)}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Xóa bài học"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Material Modal */}
      <Modal
        isOpen={materialModalOpen}
        onClose={() => setMaterialModalOpen(false)}
        title={editingMaterialId ? 'Chỉnh sửa Bài giảng' : 'Thêm Bài giảng Mới'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveMaterial} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Tiêu đề bài học *
            </label>
            <input
              type="text"
              value={materialData.title}
              onChange={(e) => setMaterialData({ ...materialData, title: e.target.value })}
              placeholder="Ví dụ: Bài 1: Cấu trúc Dự án & Cài đặt Môi trường"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Loại tài liệu *
              </label>
              <select
                value={materialData.type}
                onChange={(e) => setMaterialData({ ...materialData, type: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500 bg-white"
              >
                <option value="pdf">Tài liệu PDF</option>
                <option value="video">Video bài giảng</option>
                <option value="reading">Bài đọc / Hướng dẫn</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Thời lượng ước tính (Phút)
              </label>
              <input
                type="number"
                min="1"
                value={materialData.durationMinutes}
                onChange={(e) => setMaterialData({ ...materialData, durationMinutes: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
              />
            </div>
          </div>

          {/* Type specific inputs */}
          {materialData.type === 'video' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Đường dẫn Video (YouTube / MP4 URL) *
              </label>
              <input
                type="text"
                value={materialData.url}
                onChange={(e) => setMaterialData({ ...materialData, url: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
                required
              />
            </div>
          )}

          {materialData.type === 'pdf' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Tải lên Tệp PDF từ máy tính
                </label>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileUpload}
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
                />
                {uploadingFile && <p className="text-xs text-brand-600 mt-1">Đang tải tệp lên máy chủ...</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Hoặc nhập URL trực tiếp tệp PDF
                </label>
                <input
                  type="text"
                  value={materialData.fileUrl}
                  onChange={(e) => setMaterialData({ ...materialData, fileUrl: e.target.value })}
                  placeholder="https://example.com/document.pdf hoặc /uploads/..."
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Nội dung bài học / Hướng dẫn chi tiết
            </label>
            <textarea
              rows={5}
              value={materialData.content}
              onChange={(e) => setMaterialData({ ...materialData, content: e.target.value })}
              placeholder="Nội dung bài đọc, ghi chú học tập hoặc code mẫu..."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setMaterialModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={savingMaterial || uploadingFile}
              className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors disabled:opacity-60"
            >
              {savingMaterial ? 'Đang lưu...' : 'Lưu Bài giảng'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TeacherCourseEditPage;
