import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap,
  BookOpen,
  LayoutDashboard,
  ClipboardList,
  ShieldCheck,
  User,
  LogOut,
  Menu,
  X,
  ChevronDown
} from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, logout, isStudent, isTeacher, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white shadow-xs group-hover:bg-brand-700 transition-colors">
              <GraduationCap className="w-5 h-5" strokeWidth={2.2} />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-[17px] tracking-tight text-slate-900 leading-tight">
                EduSphere
              </span>
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                Online Classroom
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1.5">
            <Link
              to="/courses"
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                isActive('/courses')
                  ? 'bg-slate-100 text-slate-900 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                Khóa học
              </span>
            </Link>

            {isAuthenticated && isStudent && (
              <Link
                to="/student/dashboard"
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  isActive('/student/dashboard')
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <LayoutDashboard className="w-3.5 h-3.5 text-slate-500" />
                  Góc học tập
                </span>
              </Link>
            )}

            {isAuthenticated && (isTeacher || isAdmin) && (
              <>
                <Link
                  to="/teacher/dashboard"
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    isActive('/teacher/dashboard')
                      ? 'bg-slate-100 text-slate-900 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <LayoutDashboard className="w-3.5 h-3.5 text-slate-500" />
                    Quản lý Lớp học
                  </span>
                </Link>
                <Link
                  to="/teacher/assignments"
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    isActive('/teacher/assignments')
                      ? 'bg-slate-100 text-slate-900 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <ClipboardList className="w-3.5 h-3.5 text-slate-500" />
                    Chấm bài tập
                  </span>
                </Link>
              </>
            )}

            {isAuthenticated && isAdmin && (
              <Link
                to="/admin/dashboard"
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  isActive('/admin/dashboard')
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                  Quản trị hệ thống
                </span>
              </Link>
            )}
          </div>

          {/* Right Action / User Profile */}
          <div className="hidden md:flex items-center gap-2">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1 pl-1.5 pr-2.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-colors text-left"
                >
                  <div className="w-6 h-6 rounded-md bg-slate-800 text-white flex items-center justify-center font-semibold text-xs overflow-hidden">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      user?.name?.charAt(0) || 'U'
                    )}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-slate-800 leading-tight truncate max-w-[120px]">
                      {user?.name}
                    </span>
                    <span className="text-[10px] font-medium text-slate-500 capitalize">
                      {user?.role === 'admin'
                        ? 'Quản trị viên'
                        : user?.role === 'teacher'
                        ? 'Giảng viên'
                        : 'Sinh viên'}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div
                    className="absolute right-0 mt-1.5 w-52 bg-white rounded-lg shadow-lifted border border-slate-200 py-1 z-50"
                    onMouseLeave={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-3 py-2 border-b border-slate-100">
                      <p className="text-[11px] text-slate-500">Đăng nhập với email</p>
                      <p className="text-xs font-semibold text-slate-800 truncate">{user?.email}</p>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      Hồ sơ cá nhân
                    </Link>

                    {isStudent && (
                      <Link
                        to="/student/dashboard"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5 text-slate-400" />
                        Góc học tập
                      </Link>
                    )}

                    {(isTeacher || isAdmin) && (
                      <Link
                        to="/teacher/dashboard"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5 text-slate-400" />
                        Bàn làm việc giảng viên
                      </Link>
                    )}

                    {isAdmin && (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                        Quản trị hệ thống
                      </Link>
                    )}

                    <div className="border-t border-slate-100 my-1" />

                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full text-left px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg shadow-xs transition-colors"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
          <Link
            to="/courses"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
          >
            <BookOpen className="w-4 h-4 text-slate-500" />
            Khám phá Khóa học
          </Link>

          {isAuthenticated ? (
            <>
              {isStudent && (
                <Link
                  to="/student/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
                >
                  <LayoutDashboard className="w-4 h-4 text-slate-500" />
                  Góc học tập
                </Link>
              )}
              {(isTeacher || isAdmin) && (
                <>
                  <Link
                    to="/teacher/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
                  >
                    <LayoutDashboard className="w-4 h-4 text-slate-500" />
                    Quản lý Lớp học
                  </Link>
                  <Link
                    to="/teacher/assignments"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
                  >
                    <ClipboardList className="w-4 h-4 text-slate-500" />
                    Chấm bài tập
                  </Link>
                </>
              )}
              {isAdmin && (
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
                >
                  <ShieldCheck className="w-4 h-4 text-slate-500" />
                  Quản trị hệ thống
                </Link>
              )}
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
              >
                <User className="w-4 h-4 text-slate-500" />
                Hồ sơ cá nhân ({user?.name})
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 w-full text-left py-2 text-sm font-medium text-rose-600 hover:text-rose-700"
              >
                <LogOut className="w-4 h-4" />
                Đăng xuất
              </button>
            </>
          ) : (
            <div className="pt-2 flex flex-col gap-2 border-t border-slate-100">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 rounded-lg border border-slate-200"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg shadow-xs"
              >
                Đăng ký tài khoản
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
