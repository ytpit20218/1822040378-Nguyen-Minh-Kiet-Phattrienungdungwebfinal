import React from 'react';

const LoadingSpinner = ({ text = 'Đang tải dữ liệu...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-10 space-y-2.5">
      <div className="w-7 h-7 border-2 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      <p className="text-xs font-medium text-slate-500">{text}</p>
    </div>
  );
};

export default LoadingSpinner;
