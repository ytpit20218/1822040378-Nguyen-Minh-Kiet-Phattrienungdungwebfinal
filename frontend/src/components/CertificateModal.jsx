import React from 'react';
import Modal from './Modal';
import { Award, GraduationCap, Printer, CheckCircle2, Calendar, ShieldCheck } from 'lucide-react';

const CertificateModal = ({ isOpen, onClose, studentName, courseTitle, teacherName, completedDate, enrollmentId }) => {
  if (!isOpen) return null;

  const formattedDate = completedDate
    ? new Date(completedDate).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      })
    : new Date().toLocaleDateString('vi-VN');

  const certCode = `EDU-${new Date().getFullYear()}-${String(enrollmentId || '202601').slice(-6).toUpperCase()}`;

  const handlePrintCertificate = () => {
    const printWin = window.open('', '_blank', 'width=1050,height=740');
    if (!printWin) return;

    printWin.document.write(`
      <!DOCTYPE html>
      <html lang="vi">
      <head>
        <meta charset="UTF-8" />
        <title>Chứng chỉ - ${courseTitle}</title>
        <style>
          @page { size: A4 landscape; margin: 12mm; }
          body {
            font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
            margin: 0;
            padding: 24px;
            background: #f8fafc;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            box-sizing: border-box;
          }
          .cert {
            width: 100%;
            max-width: 960px;
            background: #ffffff;
            border: 8px double #0f172a;
            padding: 48px 56px;
            box-sizing: border-box;
            text-align: center;
            position: relative;
          }
          .inner-border {
            border: 1px solid #cbd5e1;
            padding: 36px 40px;
          }
          .brand {
            font-size: 13px;
            font-weight: 800;
            letter-spacing: 3px;
            text-transform: uppercase;
            color: #2563eb;
            margin-bottom: 12px;
          }
          .title {
            font-size: 30px;
            font-weight: 800;
            color: #0f172a;
            letter-spacing: 1px;
            margin: 0;
            text-transform: uppercase;
          }
          .subtitle {
            font-size: 13px;
            color: #64748b;
            letter-spacing: 2px;
            text-transform: uppercase;
            margin-top: 6px;
          }
          .presented {
            margin-top: 28px;
            font-size: 14px;
            color: #475569;
          }
          .student {
            font-size: 34px;
            font-weight: 800;
            color: #0f172a;
            margin: 12px 0;
            border-bottom: 2px solid #e2e8f0;
            display: inline-block;
            padding: 0 32px 8px;
          }
          .course-label {
            font-size: 14px;
            color: #475569;
            margin-top: 16px;
          }
          .course {
            font-size: 21px;
            font-weight: 700;
            color: #2563eb;
            margin: 8px auto 28px;
            max-width: 700px;
          }
          .footer {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e2e8f0;
            text-align: left;
          }
          .sig-block { text-align: center; min-width: 200px; }
          .sig-name { font-weight: 700; font-size: 15px; color: #0f172a; border-bottom: 1px solid #94a3b8; padding-bottom: 6px; margin-bottom: 6px; }
          .sig-role { font-size: 12px; color: #64748b; }
          .meta { font-size: 12px; color: #475569; line-height: 1.7; }
          .code { font-family: monospace; font-weight: 700; color: #0f172a; }
          @media print {
            body { background: #fff; padding: 0; }
          }
        </style>
      </head>
      <body>
        <div class="cert">
          <div class="inner-border">
            <div class="brand">EduSphere Online Classroom</div>
            <h1 class="title">Chứng Nhận Hoàn Thành Khóa Học</h1>
            <div class="subtitle">Certificate of Academic Completion</div>

            <div class="presented">Trân trọng trao tặng cho học viên</div>
            <div class="student">${studentName || 'Học viên'}</div>

            <div class="course-label">Đã hoàn thành xuất sắc 100% chương trình đào tạo học phần</div>
            <div class="course">${courseTitle || ''}</div>

            <div class="footer">
              <div class="meta">
                <div><strong>Ngày cấp:</strong> ${formattedDate}</div>
                <div><strong>Mã xác thực:</strong> <span class="code">${certCode}</span></div>
              </div>
              <div class="sig-block">
                <div class="sig-name">${teacherName || 'Giảng viên Phụ trách'}</div>
                <div class="sig-role">Giảng viên Phụ trách Học phần</div>
              </div>
            </div>
          </div>
        </div>
        <script>
          window.onload = function() { window.print(); };
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Chứng chỉ Hoàn thành Khóa học" maxWidth="max-w-3xl">
      <div className="space-y-5">
        {/* Preview Frame */}
        <div className="bg-white border-4 border-double border-slate-900 rounded-lg p-6 sm:p-8 text-center relative">
          <div className="border border-slate-200 p-6 sm:p-8 space-y-4">
            <div className="inline-flex items-center gap-2 text-brand-600 font-bold text-xs uppercase tracking-[0.2em]">
              <GraduationCap className="w-4 h-4" />
              <span>EduSphere Online Classroom</span>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 uppercase tracking-wide">
                Chứng Nhận Hoàn Thành
              </h2>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-[0.18em] mt-1">
                Certificate of Completion
              </p>
            </div>

            <div className="pt-2">
              <p className="text-xs text-slate-500">Trân trọng chứng nhận học viên</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 pb-2 border-b-2 border-slate-200 inline-block px-6">
                {studentName}
              </p>
            </div>

            <div className="pt-1">
              <p className="text-xs text-slate-500">Đã hoàn thành 100% nội dung bài giảng khóa học</p>
              <p className="text-base sm:text-lg font-bold text-brand-600 mt-1 max-w-xl mx-auto">
                {courseTitle}
              </p>
            </div>

            <div className="pt-6 mt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
              <div className="space-y-1 text-xs text-slate-600">
                <p className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Ngày cấp: <strong className="text-slate-900">{formattedDate}</strong></span>
                </p>
                <p className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Mã xác thực: <strong className="font-mono text-slate-900">{certCode}</strong></span>
                </p>
              </div>

              <div className="text-center sm:text-right">
                <p className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
                  {teacherName || 'Giảng viên Bộ môn'}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">Giảng viên Phụ trách Học phần</p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            Đã đủ điều kiện cấp chứng chỉ (100% bài học)
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={handlePrintCertificate}
              className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>In / Lưu PDF Chứng chỉ</span>
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default CertificateModal;
