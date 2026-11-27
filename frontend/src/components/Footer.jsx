import React from 'react';
import { GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-800">
          {/* Institutional Info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-white text-slate-900 flex items-center justify-center font-bold">
                <GraduationCap className="w-3.5 h-3.5" />
              </div>
              <span className="text-sm font-semibold text-white tracking-tight">EduSphere</span>
            </div>
            <p className="text-slate-400 text-[12px] leading-relaxed">
              Nền tảng quản lý học tập và đào tạo trực tuyến dành cho các tổ chức giáo dục và trường đại học.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-[11px] font-semibold text-slate-200 uppercase tracking-wider mb-3">
              Chuyên ngành
            </h4>
            <ul className="space-y-2 text-[12px]">
              <li><Link to="/courses" className="hover:text-white transition-colors">Tất cả khóa học</Link></li>
              <li><Link to="/courses?level=Beginner" className="hover:text-white transition-colors">Dành cho người mới bắt đầu</Link></li>
              <li><Link to="/courses?level=Intermediate" className="hover:text-white transition-colors">Trình độ trung cấp</Link></li>
              <li><Link to="/courses?level=Advanced" className="hover:text-white transition-colors">Chuyên sâu nâng cao</Link></li>
            </ul>
          </div>

          {/* Roles */}
          <div>
            <h4 className="text-[11px] font-semibold text-slate-200 uppercase tracking-wider mb-3">
              Quy chế vai trò
            </h4>
            <ul className="space-y-2 text-[12px]">
              <li><span className="text-slate-300">Sinh viên:</span> Tham gia học, làm bài tập và nhận điểm</li>
              <li><span className="text-slate-300">Giảng viên:</span> Biên soạn giáo trình và đánh giá bài làm</li>
              <li><span className="text-slate-300">Quản trị:</span> Kiểm soát người dùng và danh mục đào tạo</li>
            </ul>
          </div>

          {/* Architecture */}
          <div>
            <h4 className="text-[11px] font-semibold text-slate-200 uppercase tracking-wider mb-3">
              Kiến trúc triển khai
            </h4>
            <p className="text-slate-400 text-[12px] leading-relaxed mb-2">
              Xây dựng trên nền tảng MERN Stack (MongoDB, Express, React, Node.js) kết hợp xác thực bảo mật chuẩn JWT.
            </p>
            <span className="inline-block text-[11px] font-mono text-slate-500">v1.0.0 — Production Ready</span>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-2">
          <p>© 2026 EduSphere Online Classroom. Đồ án môn Lập trình Web.</p>
          <p>Mã nguồn tuân thủ tiêu chuẩn kiến trúc RESTful API & Component-Driven UI.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
