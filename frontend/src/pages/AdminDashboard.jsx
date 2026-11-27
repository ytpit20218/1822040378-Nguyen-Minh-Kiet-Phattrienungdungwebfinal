import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { RoleBadge, StatusBadge } from '../components/Badge';
import {
  ShieldCheck,
  Users,
  BookOpen,
  Lock,
  Unlock,
  Trash2,
  Edit,
  Plus,
  Search,
  Layers,
  GraduationCap,
  ClipboardList
} from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'categories'
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Users State
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Categories State
  const [categories, setCategories] = useState([]);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCatId, setEditingCatId] = useState(null);
  const [catForm, setCatForm] = useState({ name: '', description: '', icon: 'BookOpen' });
  const [savingCat, setSavingCat] = useState(false);

  useEffect(() => {
    fetchAdminStats();
    fetchUsers();
    fetchCategories();
  }, []);

  const fetchAdminStats = async () => {
    try {
      const res = await api.get('/dashboard/admin');
      if (res.data.success) {
        setStats(res.data.stats);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const params = {};
      if (userRoleFilter && userRoleFilter !== 'all') params.role = userRoleFilter;
      if (userStatusFilter && userStatusFilter !== 'all') params.status = userStatusFilter;
      if (userSearch.trim()) params.search = userSearch.trim();

      const res = await api.get('/users', { params });
      if (res.data.success) {
        setUsers(res.data.users);
      }
    } catch (err) {
      error('Lỗi khi tải danh sách người dùng');
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      if (res.data.success) {
        setCategories(res.data.categories);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle user account lock
  const handleToggleLock = async (targetUser) => {
    try {
      const res = await api.put(`/users/${targetUser._id}/toggle-lock`);
      if (res.data.success) {
        success(res.data.message);
        setUsers((prev) =>
          prev.map((u) => (u._id === targetUser._id ? { ...u, isLocked: !u.isLocked } : u))
        );
        fetchAdminStats();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi cập nhật trạng thái khóa tài khoản');
    }
  };

  // Change user role
  const handleChangeRole = async (targetUserId, newRole) => {
    try {
      const res = await api.put(`/users/${targetUserId}/role`, { role: newRole });
      if (res.data.success) {
        success('Cập nhật vai trò thành công');
        setUsers((prev) =>
          prev.map((u) => (u._id === targetUserId ? { ...u, role: newRole } : u))
        );
        fetchAdminStats();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi cập nhật vai trò');
    }
  };

  // Delete user
  const handleDeleteUser = async (targetUser) => {
    if (!window.confirm(`Bạn có chắc muốn xóa vĩnh viễn người dùng "${targetUser.name}"?`)) {
      return;
    }

    try {
      const res = await api.delete(`/users/${targetUser._id}`);
      if (res.data.success) {
        success('Đã xóa người dùng');
        setUsers((prev) => prev.filter((u) => u._id !== targetUser._id));
        fetchAdminStats();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi xóa người dùng');
    }
  };

  // Categories CRUD
  const openCreateCatModal = () => {
    setEditingCatId(null);
    setCatForm({ name: '', description: '', icon: 'BookOpen' });
    setCatModalOpen(true);
  };

  const openEditCatModal = (cat) => {
    setEditingCatId(cat._id);
    setCatForm({ name: cat.name, description: cat.description || '', icon: cat.icon || 'BookOpen' });
    setCatModalOpen(true);
  };

  const handleSaveCat = async (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) {
      error('Vui lòng nhập tên danh mục');
      return;
    }

    setSavingCat(true);
    try {
      let res;
      if (editingCatId) {
        res = await api.put(`/categories/${editingCatId}`, catForm);
      } else {
        res = await api.post('/categories', catForm);
      }

      if (res.data.success) {
        success(editingCatId ? 'Cập nhật danh mục thành công' : 'Tạo danh mục mới thành công');
        setCatModalOpen(false);
        fetchCategories();
        fetchAdminStats();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi lưu danh mục');
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCat = async (cat) => {
    if (!window.confirm(`Bạn có chắc muốn xóa danh mục "${cat.name}"?`)) return;

    try {
      const res = await api.delete(`/categories/${cat._id}`);
      if (res.data.success) {
        success('Đã xóa danh mục');
        fetchCategories();
        fetchAdminStats();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Lỗi khi xóa danh mục');
    }
  };

  if (loading) {
    return <LoadingSpinner text="Đang tải dữ liệu Quản trị viên..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="bg-slate-900 rounded-xl p-6 sm:p-8 text-white border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-brand-950 text-brand-300 text-xs font-semibold mb-3 border border-brand-800/80">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-400" />
            Bảng điều khiển Quản trị viên (Admin Panel)
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Quản trị Toàn diện Hệ thống
          </h1>
          <p className="mt-1.5 text-sm text-slate-300 max-w-xl leading-relaxed">
            Quản lý tài khoản người dùng, phân quyền truy cập, kiểm soát khóa tài khoản và quản trị danh mục khóa học trên toàn hệ thống.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex bg-slate-800 rounded-lg p-1 text-xs font-semibold border border-slate-700 self-start md:self-auto shrink-0">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3.5 py-2 rounded-md transition-colors flex items-center gap-2 ${
              activeTab === 'users'
                ? 'bg-brand-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Người dùng ({stats?.totalUsers || 0})</span>
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`px-3.5 py-2 rounded-md transition-colors flex items-center gap-2 ${
              activeTab === 'categories'
                ? 'bg-brand-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Danh mục ({categories.length})</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="p-4 rounded-xl bg-white border border-slate-200">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Tổng Tài khoản</span>
          <p className="text-2xl font-bold text-slate-900 mt-1 font-mono">{stats?.totalUsers || 0}</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Sinh viên</span>
          <p className="text-2xl font-bold text-emerald-700 mt-1 font-mono">{stats?.totalStudents || 0}</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Giảng viên</span>
          <p className="text-2xl font-bold text-brand-700 mt-1 font-mono">{stats?.totalTeachers || 0}</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Đang bị Khóa</span>
          <p className="text-2xl font-bold text-rose-700 mt-1 font-mono">{stats?.totalLockedUsers || 0}</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Khóa học mở</span>
          <p className="text-2xl font-bold text-brand-700 mt-1 font-mono">{stats?.publishedCourses || 0}</p>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Tổng Lượt học</span>
          <p className="text-2xl font-bold text-slate-900 mt-1 font-mono">{stats?.totalEnrollments || 0}</p>
        </div>
      </div>

      {/* TAB 1: USER MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden space-y-4 p-5 sm:p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Danh sách Người dùng Hệ thống</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Xem toàn bộ thành viên, khóa hoặc mở khóa tài khoản, và thay đổi vai trò (Role).
              </p>
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
                  placeholder="Tìm tên hoặc email..."
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:border-brand-500 w-48"
                />
              </div>

              <select
                value={userRoleFilter}
                onChange={(e) => {
                  setUserRoleFilter(e.target.value);
                  setTimeout(fetchUsers, 0);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold focus:outline-hidden bg-white text-slate-700"
              >
                <option value="all">Tất cả vai trò</option>
                <option value="student">Sinh viên</option>
                <option value="teacher">Giảng viên</option>
                <option value="admin">Quản trị viên</option>
              </select>

              <select
                value={userStatusFilter}
                onChange={(e) => {
                  setUserStatusFilter(e.target.value);
                  setTimeout(fetchUsers, 0);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold focus:outline-hidden bg-white text-slate-700"
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="active">Đang hoạt động</option>
                <option value="locked">Bị khóa</option>
              </select>

              <button
                onClick={fetchUsers}
                className="px-3.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors"
              >
                Lọc
              </button>
            </div>
          </div>

          {loadingUsers ? (
            <LoadingSpinner text="Đang tải danh sách người dùng..." />
          ) : users.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-xs">
              Không tìm thấy người dùng phù hợp với điều kiện tìm kiếm.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider bg-slate-50/60">
                    <th className="py-2.5 px-4">Người dùng</th>
                    <th className="py-2.5 px-4">Vai trò (Role)</th>
                    <th className="py-2.5 px-4">Trạng thái</th>
                    <th className="py-2.5 px-4">Ngày đăng ký</th>
                    <th className="py-2.5 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {users.map((u) => {
                    const isSelf = u._id === user?._id;
                    return (
                      <tr key={u._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center font-bold text-slate-700 shrink-0 border border-slate-200">
                              {u.avatar ? (
                                <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" />
                              ) : (
                                u.name?.charAt(0) || 'U'
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                                <span>{u.name}</span>
                                {isSelf && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                                    Bạn
                                  </span>
                                )}
                              </p>
                              <p className="text-slate-400 text-[11px]">{u.email}</p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <select
                            value={u.role}
                            disabled={isSelf}
                            onChange={(e) => handleChangeRole(u._id, e.target.value)}
                            className="px-2 py-1 rounded-md border border-slate-200 text-xs font-medium focus:outline-hidden bg-white disabled:opacity-60"
                          >
                            <option value="student">Sinh viên</option>
                            <option value="teacher">Giảng viên</option>
                            <option value="admin">Quản trị viên</option>
                          </select>
                        </td>

                        <td className="py-3 px-4">
                          <StatusBadge isLocked={u.isLocked} />
                        </td>

                        <td className="py-3 px-4 text-slate-500 text-[11px] font-mono">
                          {new Date(u.createdAt).toLocaleDateString('vi-VN')}
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Toggle Lock */}
                            <button
                              onClick={() => handleToggleLock(u)}
                              disabled={isSelf}
                              className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 transition-colors border ${
                                u.isLocked
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                              } disabled:opacity-30 disabled:cursor-not-allowed`}
                              title={u.isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                            >
                              {u.isLocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                              <span>{u.isLocked ? 'Mở khóa' : 'Khóa'}</span>
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => handleDeleteUser(u)}
                              disabled={isSelf}
                              className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                              title="Xóa người dùng"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CATEGORY MANAGEMENT */}
      {activeTab === 'categories' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden space-y-4 p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Quản lý Danh mục Khóa học</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Thiết lập và phân loại các chuyên ngành đào tạo trên nền tảng.
              </p>
            </div>
            <button
              onClick={openCreateCatModal}
              className="px-3.5 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Danh mục Mới</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 font-mono">
                      {cat.courseCount || 0} khóa học
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditCatModal(cat)}
                        className="p-1 rounded text-slate-500 hover:bg-slate-200 transition-colors"
                        title="Chỉnh sửa danh mục"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCat(cat)}
                        className="p-1 rounded text-rose-600 hover:bg-rose-100 transition-colors"
                        title="Xóa danh mục"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm">{cat.name}</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {cat.description || 'Chưa có mô tả cho danh mục này.'}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-400">
                  Slug: <span className="font-mono text-slate-600">{cat.slug}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Create/Edit Modal */}
      <Modal
        isOpen={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title={editingCatId ? 'Chỉnh sửa Danh mục' : 'Thêm Danh mục Mới'}
      >
        <form onSubmit={handleSaveCat} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Tên Danh mục *
            </label>
            <input
              type="text"
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              placeholder="Ví dụ: Khoa học Dữ liệu & AI"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Mô tả Danh mục
            </label>
            <textarea
              rows={3}
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              placeholder="Mô tả các khóa học trong danh mục..."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:outline-hidden focus:border-brand-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setCatModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={savingCat}
              className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors disabled:opacity-60"
            >
              {savingCat ? 'Đang lưu...' : 'Lưu Danh mục'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
