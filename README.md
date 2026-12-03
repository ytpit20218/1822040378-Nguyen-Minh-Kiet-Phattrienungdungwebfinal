# 🎓 HỆ THỐNG LỚP HỌC TRỰC TUYẾN (ONLINE CLASSROOM - EDUSPHERE)

> **Trường Đại học Công nghệ Đồng Nai (DNTU)** — Khoa Công nghệ Thông tin  
> **Đồ án Cuối kỳ - Học phần:** Phát triển ứng dụng web (`22DTH1 - 037021004` • Phòng `A111-Online` • Tiết `13 - 15`)  
> **Giảng viên hướng dẫn:** Trần Sơn Hải (`0932947396`)  
> **Sinh viên thực hiện:** Nguyễn Minh Kiệt (MSSV: `1822040378`)  
> **Công nghệ:** MERN Stack (MongoDB, Express.js, React.js, Node.js)

---

## 📌 1. Giới thiệu Tổng quan Dự án

**EduSphere** là nền tảng quản lý lớp học và đào tạo trực tuyến xây dựng theo kiến trúc **MERN Stack**. Hệ thống phục vụ đầy đủ quy trình giảng dạy và học tập giữa Nhà trường, Giảng viên và Sinh viên:

- **Bảo mật & Phân quyền (Authentication & Authorization):** Xác thực JWT (JSON Web Token), băm mật khẩu với Bcrypt, phân quyền 3 vai trò rõ rệt: **Admin (Quản trị viên)**, **Teacher (Giảng viên)**, **Student (Sinh viên)**.
- **Chức năng Giảng viên (Teacher):**
  - CRUD khóa học/lớp học và quản lý danh sách sinh viên ghi danh.
  - Biên soạn giáo trình đa định dạng (tài liệu PDF upload qua Multer, Video YouTube nhúng, Bài đọc).
  - Giao bài tập có hạn nộp/thang điểm; xem bài nộp và chấm điểm kèm nhận xét.
  - Tạo bài kiểm tra trắc nghiệm tự chấm điểm (**Quiz**), xem kết quả làm bài và **Bảng điểm tổng hợp + xuất CSV**.
- **Chức năng Sinh viên (Student):**
  - Tìm kiếm, lọc khóa học theo chuyên ngành/trình độ và ghi danh (Enroll).
  - Truy cập bài học, tải tài liệu PDF, đánh dấu hoàn thành bài giảng và theo dõi tiến độ `%`.
  - Tham gia **Hỏi đáp & Thảo luận** ngay dưới từng bài giảng.
  - Làm bài trắc nghiệm có đếm ngược thời gian, nộp bài tập (text/file), xem điểm số và nhận **Chứng chỉ hoàn thành** khi đạt `100%` tiến độ.
- **Chức năng Quản trị viên (Admin):**
  - Thống kê tổng quan toàn hệ thống.
  - Quản lý người dùng (phân quyền, **Khóa / Mở khóa tài khoản** tức thì).
  - CRUD danh mục chuyên ngành đào tạo.

---

## 🚀 2. Điểm nổi bật về Kỹ thuật

1. **Hỗ trợ cả MongoDB Local/Atlas và Embedded Fallback:** Tự động kết nối `MONGO_URI` hoặc MongoDB cục bộ (`127.0.0.1:27017`), đồng thời dự phòng `MongoMemoryServer` và tự động nạp dữ liệu mẫu ban đầu khi cơ sở dữ liệu trống.
2. **Giao diện Responsive:** Xây dựng bằng React 18+, Tailwind CSS và Lucide Icons, tương thích cả Desktop và Mobile.
3. **Demo Quick-Fill:** Trang đăng nhập hỗ trợ chọn nhanh tài khoản mẫu cho 3 vai trò để kiểm thử nhanh.

---

## 🔑 3. Tài khoản Kiểm thử (Demo Credentials)

Mật khẩu chung cho tất cả tài khoản mẫu: `password123`

| Vai trò (Role) | Tên người dùng | Email đăng nhập | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Admin** | Quản trị viên Hệ thống | `admin@classroom.edu.vn` | Quản lý người dùng, khóa/mở khóa, CRUD danh mục |
| **Teacher** | ThS. Trần Thị Mai | `mai.tran@classroom.edu.vn` | Quản lý khóa MERN Stack & React, chấm bài, tạo Quiz |
| **Teacher** | TS. Nguyễn Văn Toàn | `toan.nguyen@classroom.edu.vn` | Giảng viên môn Backend & Microservices |
| **Student** | Lê Hoàng Nam | `nam.le@student.edu.vn` | Đã ghi danh 3 khóa, có điểm bài tập, Quiz & chứng chỉ 100% |
| **Student** | Phạm Thùy Linh | `linh.pham@student.edu.vn` | Sinh viên đang theo học |
| **Student (Khóa)** | Hoàng Minh Tuấn | `tuan.hoang@student.edu.vn` | Tài khoản bị khóa (`isLocked: true`) dùng để test chặn đăng nhập |

---

## 🛠️ 4. Hướng dẫn Cài đặt & Khởi chạy Cục bộ

### Yêu cầu hệ thống
- **Node.js:** Phiên bản `>= 18.0.0` (khuyến nghị v20+)
- **MongoDB** (khuyến nghị MongoDB Community Server cục bộ hoặc MongoDB Atlas)

### Các bước thực hiện

#### Bước 1: Clone mã nguồn
```bash
git clone https://github.com/ytpit20218/1822040378-Nguyen-Minh-Kiet-Phattrienungdungwebfinal.git
cd 1822040378-Nguyen-Minh-Kiet-Phattrienungdungwebfinal
```

#### Bước 2: Cài đặt thư viện (Dependencies)
```bash
npm install
npm run install:all
```

#### Bước 3: Cấu hình biến môi trường
Sao chép file `backend/.env.example` thành `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/online_classroom
JWT_SECRET=classroom_mern_secret_key_2026_super_secure
JWT_EXPIRE=30d
ADMIN_SECRET=admin123
```

#### Bước 4: Nạp dữ liệu mẫu & Khởi chạy ứng dụng
**Chạy bản Production tích hợp (cổng 5000):**
```bash
npm run seed
npm run build
npm start
```
Truy cập trình duyệt tại: **[http://localhost:5000](http://localhost:5000)**

**Hoặc chạy chế độ Phát triển (Development Mode):**
```bash
npm run dev
```
- Frontend (Vite): **[http://localhost:3000](http://localhost:3000)**
- Backend API: **[http://localhost:5000](http://localhost:5000)**

---

## 🗄️ 5. Thiết kế Cơ sở Dữ liệu (MongoDB / Mongoose)

Hệ thống gồm các Collections chính:
1. **`Users`**: Tài khoản, vai trò (`admin`, `teacher`, `student`), mật khẩu băm bcrypt, trạng thái khóa (`isLocked`).
2. **`Categories`**: Danh mục chuyên ngành (`name`, `slug`, `description`, `icon`).
3. **`Courses`**: Khóa học, giảng viên phụ trách, trình độ, trạng thái và mảng bài giảng `materials` (PDF, Video, Reading).
4. **`Enrollments`**: Ghi danh học viên và tiến độ hoàn thành (`progress`, `completedMaterials`).
5. **`Assignments`**: Bài tập do giảng viên giao, hạn nộp (`dueDate`) và thang điểm (`maxScore`).
6. **`Submissions`**: Bài nộp (text/file), điểm số và nhận xét từ giảng viên.
7. **`Quizzes` & `QuizAttempts`**: Ngân hàng câu hỏi trắc nghiệm và kết quả tự chấm điểm của sinh viên.
8. **`Discussions`**: Câu hỏi và chuỗi phản hồi thảo luận theo từng bài giảng.

---

## 📡 6. API Endpoints Chính

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`
- **Courses & Materials:** `GET/POST /api/courses`, `GET/PUT/DELETE /api/courses/:id`, `POST/PUT/DELETE /api/courses/:id/materials`
- **Enrollments:** `POST /api/enrollments/:courseId`, `GET /api/enrollments/my-courses`, `PUT /api/enrollments/:courseId/progress`
- **Assignments & Submissions:** `POST /api/assignments`, `GET /api/assignments/course/:courseId`, `POST /api/submissions/:assignmentId`, `PUT /api/submissions/:id/grade`
- **Quizzes, Discussions & Gradebook:** `GET/POST /api/quizzes`, `POST /api/quizzes/:id/submit`, `GET/POST /api/discussions`, `POST /api/discussions/:id/reply`, `GET /api/gradebook/course/:courseId`
- **Admin:** `GET /api/users`, `PUT /api/users/:id/toggle-lock`, `PUT /api/users/:id/role`, `GET/POST/PUT/DELETE /api/categories`, `GET /api/dashboard/admin`

---

## 📂 7. Cấu trúc Mã nguồn

```
.
├── backend/
│   ├── config/             # Kết nối MongoDB
│   ├── controllers/        # Xử lý nghiệp vụ REST API
│   ├── middleware/         # Auth JWT, Phân quyền RBAC, Multer Upload, Error Handler
│   ├── models/             # Mongoose Schemas
│   ├── routes/             # Định tuyến API
│   ├── uploads/            # Thư mục lưu tệp tải lên
│   ├── utils/seeder.js     # Script nạp dữ liệu mẫu
│   ├── .env.example        # Mẫu biến môi trường
│   └── server.js           # Khởi chạy Express Server
├── frontend/
│   ├── src/
│   │   ├── components/     # Navbar, Footer, CourseCard, Modal, CertificateModal, Quiz, Discussion...
│   │   ├── context/        # AuthContext, ToastContext
│   │   ├── pages/          # Các màn hình cho Guest, Student, Teacher, Admin
│   │   ├── services/       # Axios API Client
│   │   ├── App.jsx         # Routing & ProtectedRoute
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js
├── .gitignore              # Loại trừ node_modules, .env, build artifacts
├── package.json            # Root scripts (start, install:all, build, dev, seed)
└── README.md
```
