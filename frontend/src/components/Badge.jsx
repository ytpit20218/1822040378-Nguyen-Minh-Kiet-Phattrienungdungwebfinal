import React from 'react';

export const RoleBadge = ({ role }) => {
  switch (role) {
    case 'admin':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-900 text-white">
          Quản trị viên
        </span>
      );
    case 'teacher':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
          Giảng viên
        </span>
      );
    case 'student':
    default:
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          Sinh viên
        </span>
      );
  }
};

export const LevelBadge = ({ level }) => {
  switch (level) {
    case 'Beginner':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
          Cơ bản
        </span>
      );
    case 'Intermediate':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
          Trung cấp
        </span>
      );
    case 'Advanced':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-800 text-white">
          Nâng cao
        </span>
      );
    default:
      return null;
  }
};

export const StatusBadge = ({ isLocked }) => {
  return isLocked ? (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
      Đang bị khóa
    </span>
  ) : (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
      Hoạt động
    </span>
  );
};
