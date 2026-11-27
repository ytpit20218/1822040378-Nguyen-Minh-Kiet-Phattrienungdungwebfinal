const mongoose = require('mongoose');
const User = require('../models/User');
const Category = require('../models/Category');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const Discussion = require('../models/Discussion');

const seedData = async (forceClean = true) => {
  try {
    if (forceClean) {
      console.log('🔄 Đang làm sạch cơ sở dữ liệu cũ...');
      await Discussion.deleteMany({});
      await QuizAttempt.deleteMany({});
      await Quiz.deleteMany({});
      await Submission.deleteMany({});
      await Assignment.deleteMany({});
      await Enrollment.deleteMany({});
      await Course.deleteMany({});
      await Category.deleteMany({});
      await User.deleteMany({});
    }

    console.log('🌱 Đang tạo dữ liệu Người dùng (Users)...');
    const admin = await User.create({
      name: 'Quản trị viên Hệ thống (Admin)',
      email: 'admin@classroom.edu.vn',
      password: 'password123',
      role: 'admin',
      bio: 'Quản trị viên toàn quyền hệ thống Online Classroom.',
      headline: 'System Administrator'
    });

    const teacher1 = await User.create({
      name: 'TS. Nguyễn Văn Toàn',
      email: 'toan.nguyen@classroom.edu.vn',
      password: 'password123',
      role: 'teacher',
      bio: 'Tiến sĩ Khoa học Máy tính, 10 năm kinh nghiệm giảng dạy Web & Cloud Computing.',
      headline: 'Senior Web Engineering Lecturer',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300'
    });

    const teacher2 = await User.create({
      name: 'ThS. Trần Thị Mai',
      email: 'mai.tran@classroom.edu.vn',
      password: 'password123',
      role: 'teacher',
      bio: 'Chuyên gia phát triển Fullstack JavaScript và kiến trúc ứng dụng MERN Stack.',
      headline: 'Fullstack JavaScript Architect & Mentor',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300'
    });

    const teacher3 = await User.create({
      name: 'PGS.TS. Đặng Minh Khoa',
      email: 'khoa.dang@classroom.edu.vn',
      password: 'password123',
      role: 'teacher',
      bio: 'Phó Giáo sư chuyên ngành Trí tuệ Nhân tạo, Học máy và Phân tích Dữ liệu lớn.',
      headline: 'AI & Data Science Researcher',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300'
    });

    const teacher4 = await User.create({
      name: 'ThS. Vũ Ngọc Hân',
      email: 'han.vu@classroom.edu.vn',
      password: 'password123',
      role: 'teacher',
      bio: 'Lead Product Designer với hơn 8 năm xây dựng Design System và giảng dạy UI/UX.',
      headline: 'Lead UI/UX & Product Designer',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300'
    });

    const student1 = await User.create({
      name: 'Lê Hoàng Nam',
      email: 'nam.le@student.edu.vn',
      password: 'password123',
      role: 'student',
      bio: 'Sinh viên năm 3 ngành Công nghệ Thông tin, đam mê phát triển ứng dụng web.',
      headline: 'Web Development Enthusiast',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300'
    });

    const student2 = await User.create({
      name: 'Phạm Thùy Linh',
      email: 'linh.pham@student.edu.vn',
      password: 'password123',
      role: 'student',
      bio: 'Sinh viên năm 2 Khoa CNTT, thích thiết kế giao diện và React.js.',
      headline: 'Frontend Developer in Training',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300'
    });

    const student3 = await User.create({
      name: 'Hoàng Minh Tuấn (Tài khoản Khóa)',
      email: 'tuan.hoang@student.edu.vn',
      password: 'password123',
      role: 'student',
      isLocked: true,
      bio: 'Tài khoản ví dụ bị quản trị viên khóa do vi phạm quy chế lớp học.',
      headline: 'Suspended Account Demo'
    });

    const student4 = await User.create({
      name: 'Nguyễn Quốc Bảo',
      email: 'bao.nguyen@student.edu.vn',
      password: 'password123',
      role: 'student',
      bio: 'Sinh viên năm 4 chuyên ngành Kỹ thuật Phần mềm, định hướng Backend & DevOps.',
      headline: 'Backend & Cloud Student',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300'
    });

    const student5 = await User.create({
      name: 'Trần Minh Anh',
      email: 'anh.tran@student.edu.vn',
      password: 'password123',
      role: 'student',
      bio: 'Sinh viên năm 3 Khoa học Dữ liệu, yêu thích Python và Machine Learning.',
      headline: 'Data Science & AI Student',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300'
    });

    const student6 = await User.create({
      name: 'Võ Thành Đạt',
      email: 'dat.vo@student.edu.vn',
      password: 'password123',
      role: 'student',
      bio: 'Sinh viên năm 2 Công nghệ Thông tin, đang học thiết kế UI/UX và lập trình web.',
      headline: 'IT Sophomore & UI Enthusiast',
      avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=300'
    });

    console.log('🌱 Đang tạo dữ liệu Danh mục (Categories)...');
    const catWeb = await Category.create({
      name: 'Lập trình Web & Frontend',
      description: 'Chuyên sâu HTML, CSS, JavaScript, React.js, Tailwind CSS và Next.js.',
      icon: 'Code'
    });

    const catBackend = await Category.create({
      name: 'Backend & Cơ sở dữ liệu',
      description: 'Node.js, Express.js, MongoDB, RESTful API và kiến trúc phân tầng.',
      icon: 'Server'
    });

    const catData = await Category.create({
      name: 'Khoa học Dữ liệu & AI',
      description: 'Python, Machine Learning, Xử lý dữ liệu lớn và Trí tuệ nhân tạo.',
      icon: 'Cpu'
    });

    const catDesign = await Category.create({
      name: 'Thiết kế UI/UX',
      description: 'Figma, Tư duy thiết kế giao diện người dùng và tối ưu trải nghiệm.',
      icon: 'Palette'
    });

    console.log('🌱 Đang tạo dữ liệu Khóa học (Courses & Materials)...');
    const course1 = await Course.create({
      title: 'Lập trình Ứng dụng Web Toàn diện với MERN Stack',
      shortDescription: 'Làm chủ MongoDB, Express.js, React.js và Node.js từ con số không đến triển khai ứng dụng thực tế.',
      description: `Khóa học được thiết kế chuyên sâu dành cho sinh viên và lập trình viên muốn làm chủ công nghệ MERN Stack. 
Nội dung bao gồm:
1. Kiến trúc RESTful API chuẩn công nghiệp với Node.js và Express.
2. Thiết kế và tối ưu lược đồ cơ sở dữ liệu MongoDB bằng Mongoose ODM.
3. Xây dựng Frontend hiện đại với React.js, Hooks, Context API và Tailwind CSS.
4. Bảo mật hệ thống với JWT, mã hóa Bcrypt và phân quyền người dùng theo vai trò (RBAC).`,
      category: catWeb._id,
      teacher: teacher2._id,
      level: 'Intermediate',
      thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800',
      status: 'published',
      enrolledCount: 4,
      materials: [
        {
          title: 'Bài 1: Tổng quan Kiến trúc MERN Stack & Cấu hình Môi trường',
          description: 'Tìm hiểu luồng dữ liệu Client-Server và cách tổ chức thư mục dự án chuẩn.',
          type: 'pdf',
          fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          content: 'Tài liệu hướng dẫn cài đặt Node.js v20+, MongoDB và cấu hình VS Code cho dự án MERN.',
          durationMinutes: 20,
          order: 1
        },
        {
          title: 'Bài 2: Video bài giảng: Thiết kế RESTful API chuẩn mực với Express',
          description: 'Xây dựng Router, Controller, Model và xử lý lỗi Error Handling Middleware.',
          type: 'video',
          url: 'https://www.youtube.com/watch?v=7CqJlxBYj-M',
          content: 'Xem video hướng dẫn chi tiết cách viết Controller và phân tầng kiến trúc backend.',
          durationMinutes: 45,
          order: 2
        },
        {
          title: 'Bài 3: Hướng dẫn Xác thực Bảo mật JWT & Cơ chế Phân quyền',
          description: 'Chi tiết cách tạo access token, giải mã và bảo vệ các routes riêng tư.',
          type: 'reading',
          content: `### 1. Giới thiệu về JSON Web Token (JWT)
JWT là một chuẩn mở (RFC 7519) định nghĩa một phương thức truyền tải thông tin an toàn giữa các bên dưới dạng JSON Object.

### 2. Cấu trúc của JWT
- **Header:** Xác định loại token và thuật toán ký (thường là HMAC SHA256).
- **Payload:** Chứa các claims thông tin người dùng (id, email, role).
- **Signature:** Chữ ký số đảm bảo token không bị giả mạo khi truyền qua mạng.`,
          durationMinutes: 30,
          order: 3
        },
        {
          title: 'Bài 4: Tích hợp Frontend React với Axios & Quản lý State Context',
          description: 'Kết nối React UI với API backend và lưu trữ token an toàn trong LocalStorage.',
          type: 'video',
          url: 'https://www.youtube.com/watch?v=law4x0p4Yd8',
          content: 'Thực hành tạo AuthContext và Custom Hook useAuth cho toàn bộ ứng dụng.',
          durationMinutes: 40,
          order: 4
        }
      ]
    });

    const course2 = await Course.create({
      title: 'React.js & Tailwind CSS: Xây dựng Giao diện Người dùng Hiện đại',
      shortDescription: 'Học cách xây dựng các giao diện web responsive, đẹp mắt và hiệu năng cao với React Hooks và Tailwind CSS.',
      description: `Khóa học này tập trung 100% vào phát triển Frontend hiện đại.
Học viên sẽ được học:
- Functional Components, useEffect, useState, useMemo, useCallback.
- Quản lý State tập trung không cần thư viện bên thứ ba phức tạp.
- Sử dụng utility classes của Tailwind CSS để làm chủ responsive layout.
- Xây dựng component reusable, accessible và chuẩn UI/UX.`,
      category: catWeb._id,
      teacher: teacher2._id,
      level: 'Beginner',
      thumbnail: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=800',
      status: 'published',
      enrolledCount: 3,
      materials: [
        {
          title: 'Bài 1: Cẩm nang React Hooks và Vòng đời Component',
          description: 'Hiểu sâu về Re-render, Dependency Array trong useEffect.',
          type: 'pdf',
          fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          content: 'Tài liệu tóm tắt các React Hooks thông dụng nhất và các bẫy thường gặp.',
          durationMinutes: 25,
          order: 1
        },
        {
          title: 'Bài 2: Video: Làm chủ Tailwind CSS & Thiết kế Responsive Web',
          description: 'Thực hành thiết kế giao diện Dashboard theo chuẩn Mobile First.',
          type: 'video',
          url: 'https://www.youtube.com/watch?v=dFgzHOX84xQ',
          content: 'Xem video hướng dẫn xây dựng Navbar và Hero section với Tailwind CSS.',
          durationMinutes: 35,
          order: 2
        }
      ]
    });

    const course3 = await Course.create({
      title: 'Xây dựng Backend RESTful API Chuyên nghiệp với Node.js & MongoDB',
      shortDescription: 'Thiết kế cơ sở dữ liệu NoSQL hiệu quả, xử lý xác thực bảo mật và viết tài liệu API tiêu chuẩn.',
      description: `Khóa học chuyên sâu dành cho lập trình viên Backend.
- Tìm hiểu Mongoose Schema, Indexes, Aggregation Pipeline.
- Kỹ thuật phân trang (Pagination), lọc tìm kiếm (Filtering) và sắp xếp (Sorting).
- Xử lý tải tệp đa phương tiện an toàn bằng Multer.
- Viết tài liệu API với Postman và Swagger.`,
      category: catBackend._id,
      teacher: teacher1._id,
      level: 'Intermediate',
      thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800',
      status: 'published',
      enrolledCount: 2,
      materials: [
        {
          title: 'Bài 1: Thiết kế Cơ sở dữ liệu và Mối quan hệ trong MongoDB',
          description: 'So sánh Embedding vs Referencing documents trong Mongoose.',
          type: 'reading',
          content: 'So sánh Embedded Documents vs Reference Documents trong thiết kế dữ liệu NoSQL hiệu năng cao.',
          durationMinutes: 30,
          order: 1
        },
        {
          title: 'Bài 2: Tối ưu truy vấn với Index và Aggregation Pipeline',
          description: 'Hướng dẫn phân tích Explain Plan và tạo Compound Index.',
          type: 'pdf',
          fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          content: 'Tài liệu thực hành tối ưu hóa hiệu năng truy vấn trên hàng triệu bản ghi MongoDB.',
          durationMinutes: 40,
          order: 2
        }
      ]
    });

    const course4 = await Course.create({
      title: 'Thiết kế Trải nghiệm Người dùng (UI/UX) với Figma',
      shortDescription: 'Từ ý tưởng phác thảo Wireframe đến bản thiết kế Prototype tương tác hoàn chỉnh.',
      description: 'Làm chủ công cụ Figma, hiểu rõ tâm lý người dùng và nguyên lý thiết kế ứng dụng web hiện đại.',
      category: catDesign._id,
      teacher: teacher4._id,
      level: 'Beginner',
      thumbnail: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800',
      status: 'published',
      enrolledCount: 2,
      materials: [
        {
          title: 'Bài 1: Nguyên lý thị giác và Hệ thống màu sắc trong Thiết kế Web',
          description: 'Quy tắc 60-30-10, Độ tương phản màu và Typography.',
          type: 'pdf',
          fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          durationMinutes: 20,
          order: 1
        },
        {
          title: 'Bài 2: Auto Layout & Component Variants trong Figma',
          description: 'Thiết kế giao diện linh hoạt tự co giãn theo kích thước màn hình.',
          type: 'reading',
          content: 'Hướng dẫn chi tiết cách tổ chức Component Library và Variables trong Figma.',
          durationMinutes: 30,
          order: 2
        }
      ]
    });

    const course5 = await Course.create({
      title: 'Python & Machine Learning Ứng dụng cho Người mới',
      shortDescription: 'Nắm vững nền tảng Python, Pandas, Scikit-Learn và xây dựng các mô hình dự đoán thực tế.',
      description: `Khóa học nhập môn Khoa học Dữ liệu và Học máy dành cho sinh viên CNTT.
- Xử lý và làm sạch dữ liệu với NumPy và Pandas.
- Trực quan hóa dữ liệu chuyên nghiệp với Matplotlib & Seaborn.
- Xây dựng mô hình hồi quy tuyến tính, phân loại (Logistic Regression, Random Forest).
- Đánh giá mô hình với Cross-Validation, Precision, Recall và F1-Score.`,
      category: catData._id,
      teacher: teacher3._id,
      level: 'Beginner',
      thumbnail: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800',
      status: 'published',
      enrolledCount: 3,
      materials: [
        {
          title: 'Bài 1: Làm sạch và Khám phá Dữ liệu (EDA) với Pandas',
          description: 'Kỹ thuật xử lý dữ liệu thiếu, chuẩn hóa đặc trưng và phân tích tương quan.',
          type: 'pdf',
          fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          content: 'Tài liệu hướng dẫn thực hành phân tích dữ liệu trên Jupyter Notebook.',
          durationMinutes: 35,
          order: 1
        },
        {
          title: 'Bài 2: Video: Xây dựng Mô hình Phân loại với Scikit-Learn',
          description: 'Thực hành chia tập Train/Test và huấn luyện mô hình dự đoán.',
          type: 'video',
          url: 'https://www.youtube.com/watch?v=7eh4d6sabA0',
          content: 'Video hướng dẫn từng bước xây dựng pipeline Machine Learning.',
          durationMinutes: 50,
          order: 2
        },
        {
          title: 'Bài 3: Đánh giá Mô hình & Chống Overfitting',
          description: 'Hiểu rõ Bias-Variance Tradeoff và kỹ thuật Regularization.',
          type: 'reading',
          content: 'Phân tích Ma trận nhầm lẫn (Confusion Matrix) và đường cong ROC-AUC.',
          durationMinutes: 25,
          order: 3
        }
      ]
    });

    const course6 = await Course.create({
      title: 'Phân tích Dữ liệu Lớn & Deep Learning với PyTorch',
      shortDescription: 'Thiết kế mạng nơ-ron sâu (CNN, Transformer) và triển khai mô hình AI vào hệ thống thực tế.',
      description: `Khóa học nâng cao giúp học viên tiếp cận kiến trúc Deep Learning hiện đại.
- Hiểu bản chất Backpropagation, Tensor và Autograd trong PyTorch.
- Xây dựng mạng CNN nhận diện hình ảnh và mạng RNN/Transformer xử lý ngôn ngữ tự nhiên.
- Triển khai mô hình AI dưới dạng REST API với FastAPI.`,
      category: catData._id,
      teacher: teacher3._id,
      level: 'Advanced',
      thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
      status: 'published',
      enrolledCount: 2,
      materials: [
        {
          title: 'Bài 1: Kiến trúc Mạng Nơ-ron & Tensors trong PyTorch',
          description: 'Làm quen với tính toán song song trên GPU và Autograd.',
          type: 'reading',
          content: 'Hướng dẫn thiết lập PyTorch và xây dựng lớp nn.Module tùy chỉnh.',
          durationMinutes: 40,
          order: 1
        },
        {
          title: 'Bài 2: Ứng dụng CNN cho Bài toán Phân loại Ảnh Y tế',
          description: 'Fine-tuning ResNet và đánh giá độ chính xác trên tập kiểm thử.',
          type: 'pdf',
          fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          content: 'Slide bài giảng về Transfer Learning và Data Augmentation.',
          durationMinutes: 45,
          order: 2
        }
      ]
    });

    const course7 = await Course.create({
      title: 'Kiến trúc Microservices, Docker & Triển khai Cloud',
      shortDescription: 'Đóng gói ứng dụng Node.js với Docker, thiết lập CI/CD và vận hành hệ thống chịu tải cao.',
      description: `Trang bị kỹ năng DevOps và kiến trúc hệ thống phân tán cho kỹ sư Backend.
- Viết Dockerfile tối ưu multi-stage build và quản lý nhiều dịch vụ bằng Docker Compose.
- Thiết kế API Gateway, giao tiếp bất đồng bộ với Message Queue (RabbitMQ / Redis).
- Triển khai tự động bằng GitHub Actions và giám sát log hệ thống.`,
      category: catBackend._id,
      teacher: teacher1._id,
      level: 'Advanced',
      thumbnail: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800',
      status: 'published',
      enrolledCount: 2,
      materials: [
        {
          title: 'Bài 1: Containerization với Docker & Docker Compose',
          description: 'Đóng gói hệ thống MERN Stack hoàn chỉnh chạy đồng nhất mọi môi trường.',
          type: 'pdf',
          fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          content: 'Hướng dẫn viết Dockerfile chuẩn bảo mật và tối ưu dung lượng image.',
          durationMinutes: 35,
          order: 1
        },
        {
          title: 'Bài 2: Thiết kế Reverse Proxy & Load Balancing với Nginx',
          description: 'Cấu hình HTTPS, nén Gzip và cân bằng tải cho nhiều thực thể Node.js.',
          type: 'reading',
          content: 'Chi tiết file cấu hình nginx.conf cho ứng dụng SPA + REST API.',
          durationMinutes: 30,
          order: 2
        }
      ]
    });

    const course8 = await Course.create({
      title: 'Design System & Prototyping Nâng cao cho Ứng dụng Web',
      shortDescription: 'Xây dựng hệ thống thiết kế đồng bộ, chuẩn hóa Design Tokens và bàn giao mượt mà cho lập trình viên.',
      description: `Dành cho sinh viên và Designer muốn nâng tầm kỹ năng thiết kế sản phẩm thực chiến.
- Xây dựng hệ thống màu sắc, khoảng cách (spacing), typography scale và component states.
- Tạo Interactive Prototype phục vụ kiểm thử người dùng (Usability Testing).
- Phối hợp hiệu quả giữa Figma Design Tokens và Tailwind CSS.`,
      category: catDesign._id,
      teacher: teacher4._id,
      level: 'Intermediate',
      thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800',
      status: 'published',
      enrolledCount: 2,
      materials: [
        {
          title: 'Bài 1: Thiết lập Design Tokens & Hệ thống Lưới 8pt',
          description: 'Quy chuẩn tỷ lệ, khoảng cách và độ tương phản chuẩn WCAG AA.',
          type: 'reading',
          content: 'Hướng dẫn định nghĩa Semantic Tokens cho giao diện sáng và tối.',
          durationMinutes: 25,
          order: 1
        },
        {
          title: 'Bài 2: Kiểm thử Khả năng Sử dụng (Usability Testing)',
          description: 'Quy trình phỏng vấn người dùng và cải tiến giao diện dựa trên dữ liệu.',
          type: 'pdf',
          fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          content: 'Bộ câu hỏi mẫu và biểu mẫu đánh giá trải nghiệm người dùng.',
          durationMinutes: 30,
          order: 2
        }
      ]
    });

    console.log('🌱 Đang tạo dữ liệu Ghi danh (Enrollments)...');
    await Enrollment.create([
      {
        student: student1._id,
        course: course1._id,
        progress: 75,
        completedMaterials: [
          course1.materials[0]._id,
          course1.materials[1]._id,
          course1.materials[2]._id
        ],
        status: 'active'
      },
      {
        student: student1._id,
        course: course2._id,
        progress: 100,
        completedMaterials: [course2.materials[0]._id, course2.materials[1]._id],
        status: 'completed'
      },
      {
        student: student1._id,
        course: course5._id,
        progress: 33,
        completedMaterials: [course5.materials[0]._id],
        status: 'active'
      },
      {
        student: student2._id,
        course: course1._id,
        progress: 50,
        completedMaterials: [course1.materials[0]._id, course1.materials[1]._id],
        status: 'active'
      },
      {
        student: student2._id,
        course: course2._id,
        progress: 100,
        completedMaterials: [course2.materials[0]._id, course2.materials[1]._id],
        status: 'completed'
      },
      {
        student: student2._id,
        course: course4._id,
        progress: 50,
        completedMaterials: [course4.materials[0]._id],
        status: 'active'
      },
      {
        student: student2._id,
        course: course8._id,
        progress: 50,
        completedMaterials: [course8.materials[0]._id],
        status: 'active'
      },
      {
        student: student4._id,
        course: course1._id,
        progress: 50,
        completedMaterials: [course1.materials[0]._id, course1.materials[1]._id],
        status: 'active'
      },
      {
        student: student4._id,
        course: course3._id,
        progress: 100,
        completedMaterials: [course3.materials[0]._id, course3.materials[1]._id],
        status: 'completed'
      },
      {
        student: student4._id,
        course: course7._id,
        progress: 50,
        completedMaterials: [course7.materials[0]._id],
        status: 'active'
      },
      {
        student: student5._id,
        course: course5._id,
        progress: 67,
        completedMaterials: [course5.materials[0]._id, course5.materials[1]._id],
        status: 'active'
      },
      {
        student: student5._id,
        course: course6._id,
        progress: 50,
        completedMaterials: [course6.materials[0]._id],
        status: 'active'
      },
      {
        student: student5._id,
        course: course3._id,
        progress: 50,
        completedMaterials: [course3.materials[0]._id],
        status: 'active'
      },
      {
        student: student6._id,
        course: course1._id,
        progress: 25,
        completedMaterials: [course1.materials[0]._id],
        status: 'active'
      },
      {
        student: student6._id,
        course: course2._id,
        progress: 50,
        completedMaterials: [course2.materials[0]._id],
        status: 'active'
      },
      {
        student: student6._id,
        course: course4._id,
        progress: 100,
        completedMaterials: [course4.materials[0]._id, course4.materials[1]._id],
        status: 'completed'
      },
      {
        student: student6._id,
        course: course5._id,
        progress: 33,
        completedMaterials: [course5.materials[0]._id],
        status: 'active'
      },
      {
        student: student6._id,
        course: course6._id,
        progress: 0,
        completedMaterials: [],
        status: 'active'
      },
      {
        student: student6._id,
        course: course7._id,
        progress: 50,
        completedMaterials: [course7.materials[0]._id],
        status: 'active'
      },
      {
        student: student6._id,
        course: course8._id,
        progress: 0,
        completedMaterials: [],
        status: 'active'
      }
    ]);

    console.log('🌱 Đang tạo dữ liệu Bài tập (Assignments)...');
    const assignment1 = await Assignment.create({
      course: course1._id,
      teacher: teacher2._id,
      title: 'Bài tập 1: Xây dựng Hệ thống Xác thực JWT và Phân quyền 3 vai trò',
      description: `Yêu cầu:
1. Viết API đăng ký, đăng nhập trả về JSON Web Token.
2. Viết Middleware 'protect' kiểm tra token và kiểm tra trạng thái khóa tài khoản (isLocked).
3. Viết Middleware 'authorize' phân quyền theo các vai trò: admin, teacher, student.
4. Nộp mã nguồn hoặc giải thích kèm ảnh chụp màn hình kiểm thử Postman.`,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      maxScore: 100
    });

    const assignment2 = await Assignment.create({
      course: course1._id,
      teacher: teacher2._id,
      title: 'Bài tập 2: Xây dựng Giao diện Quản lý Khóa học cho Giảng viên (React)',
      description: 'Tạo trang danh sách khóa học của giảng viên, thêm/sửa/xóa khóa học và tài liệu bài học.',
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      maxScore: 100
    });

    const assignment3 = await Assignment.create({
      course: course2._id,
      teacher: teacher2._id,
      title: 'Bài tập: Xây dựng Ứng dụng Quản lý Công việc với React Hooks',
      description: 'Sử dụng useState, useEffect và localStorage để lưu trữ danh sách công việc. Giao diện thiết kế bằng Tailwind CSS.',
      dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      maxScore: 100
    });

    const assignment4 = await Assignment.create({
      course: course5._id,
      teacher: teacher3._id,
      title: 'Bài tập 1: Phân tích Dữ liệu Khám phá (EDA) tập dữ liệu Sinh viên',
      description: 'Sử dụng Pandas và Matplotlib để làm sạch dữ liệu, vẽ biểu đồ phân phối điểm và tìm yếu tố tương quan lớn nhất.',
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      maxScore: 100
    });

    const assignment5 = await Assignment.create({
      course: course3._id,
      teacher: teacher1._id,
      title: 'Bài tập 1: Thiết kế Schema MongoDB & Tối ưu Index',
      description: 'Thiết kế các collection Users, Courses, Enrollments và viết câu lệnh Aggregation thống kê số lượng học viên theo danh mục.',
      dueDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
      maxScore: 100
    });

    console.log('🌱 Đang tạo dữ liệu Bài nộp & Chấm điểm (Submissions & Grading)...');
    await Submission.create([
      {
        assignment: assignment1._id,
        course: course1._id,
        student: student1._id,
        submissionText: `Em đã hoàn thành bài tập theo đúng yêu cầu:
- Đã cài đặt Jsonwebtoken và Bcryptjs.
- Viết 2 middleware protect và authorize('admin', 'teacher', 'student').
- Đã kiểm tra trạng thái isLocked trong authMiddleware.
- Em đã test đầy đủ các trường hợp hợp lệ và không hợp lệ qua Postman.`,
        fileUrl: '/uploads/submission-sample-code.zip',
        fileName: 'MERN_Auth_NamLe.zip',
        submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        status: 'graded',
        score: 95,
        feedback: 'Bài làm xuất sắc! Cấu trúc mã nguồn chuẩn MVC, xử lý lỗi chặt chẽ và bảo mật tốt.',
        gradedBy: teacher2._id,
        gradedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        assignment: assignment1._id,
        course: course1._id,
        student: student2._id,
        submissionText: `Em xin nộp bài tập 1. Em đã hoàn thiện các routes auth và middleware phân quyền, đồng thời xử lý mã hóa mật khẩu trước khi lưu vào MongoDB.`,
        fileUrl: '/uploads/submission-auth-linh.pdf',
        fileName: 'BaoCao_Auth_LinhPham.pdf',
        submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        status: 'graded',
        score: 88,
        feedback: 'Bài làm tốt, đáp ứng đúng yêu cầu. Cần bổ sung thêm kiểm tra thời hạn hết hạn token ở client.',
        gradedBy: teacher2._id,
        gradedAt: new Date()
      },
      {
        assignment: assignment1._id,
        course: course1._id,
        student: student4._id,
        submissionText: `Em nộp bài tập xác thực JWT kèm file Postman collection đã kiểm thử toàn bộ 3 vai trò.`,
        submittedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
        status: 'submitted'
      },
      {
        assignment: assignment3._id,
        course: course2._id,
        student: student1._id,
        submissionText: `Em đã xây dựng xong Todo App với Tailwind CSS và React Hooks (useState + useEffect). Giao diện responsive trên cả điện thoại và máy tính.`,
        fileUrl: '/uploads/todo-react-app.zip',
        fileName: 'Todo_React_NamLe.zip',
        submittedAt: new Date(),
        status: 'submitted'
      },
      {
        assignment: assignment4._id,
        course: course5._id,
        student: student5._id,
        submissionText: `Em đã hoàn thành notebook EDA với Pandas & Seaborn, xử lý xong các giá trị null và trực quan hóa ma trận tương quan.`,
        submittedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
        status: 'graded',
        score: 92,
        feedback: 'Phân tích rất rõ ràng, biểu đồ trực quan dễ hiểu.',
        gradedBy: teacher3._id,
        gradedAt: new Date()
      }
    ]);

    console.log('🌱 Đang tạo dữ liệu Trắc nghiệm (Quizzes & Attempts)...');
    const quiz1 = await Quiz.create({
      course: course1._id,
      teacher: teacher2._id,
      title: 'Kiểm tra nhanh Chương 1-3: Kiến trúc MERN & Bảo mật JWT',
      description: 'Bài kiểm tra trắc nghiệm tự chấm điểm đánh giá kiến thức về Express Middleware, Mongoose và JWT.',
      timeLimitMinutes: 10,
      questions: [
        {
          questionText: 'Thành phần nào trong chuỗi JSON Web Token (JWT) chứa thông tin claims như userId và role?',
          options: ['Header', 'Payload', 'Signature', 'Secret Key'],
          correctOptionIndex: 1,
          explanation: 'Payload là phần thứ hai của JWT (được mã hóa Base64Url) dùng để lưu trữ dữ liệu claims như id, email, role.'
        },
        {
          questionText: 'Trong Express.js, một Error Handling Middleware hợp lệ bắt buộc phải có bao nhiêu tham số?',
          options: ['2 tham số (req, res)', '3 tham số (req, res, next)', '4 tham số (err, req, res, next)', '5 tham số'],
          correctOptionIndex: 2,
          explanation: 'Express nhận diện middleware xử lý lỗi thông qua chữ ký đúng 4 tham số: (err, req, res, next).'
        },
        {
          questionText: 'Phương thức nào của Mongoose dùng để lấy dữ liệu chi tiết của tài liệu tham chiếu (ref) từ collection khác?',
          options: ['join()', 'populate()', 'lookup()', 'include()'],
          correctOptionIndex: 1,
          explanation: 'Mongoose cung cấp hàm .populate() để tự động thay thế ObjectId tham chiếu bằng document tương ứng.'
        },
        {
          questionText: 'Mã trạng thái HTTP nào phù hợp nhất khi người dùng đã đăng nhập hợp lệ nhưng không có quyền truy cập tài nguyên (ví dụ: Student gọi API của Admin)?',
          options: ['400 Bad Request', '401 Unauthorized', '403 Forbidden', '404 Not Found'],
          correctOptionIndex: 2,
          explanation: '401 dùng khi chưa xác thực, còn 403 Forbidden dùng khi đã xác thực nhưng không đủ quyền hạn (RBAC).'
        }
      ]
    });

    const quiz2 = await Quiz.create({
      course: course5._id,
      teacher: teacher3._id,
      title: 'Trắc nghiệm Nhập môn Machine Learning & EDA',
      description: 'Kiểm tra kiến thức nền tảng về Pandas, chia tập dữ liệu và đánh giá mô hình.',
      timeLimitMinutes: 10,
      questions: [
        {
          questionText: 'Thư viện Python nào chuyên dùng để thao tác dữ liệu dạng bảng (DataFrame)?',
          options: ['Matplotlib', 'Pandas', 'Flask', 'Pygame'],
          correctOptionIndex: 1,
          explanation: 'Pandas cung cấp cấu trúc dữ liệu DataFrame và Series tối ưu cho xử lý dữ liệu dạng bảng.'
        },
        {
          questionText: 'Hiện tượng mô hình đạt độ chính xác rất cao trên tập huấn luyện nhưng kém trên tập kiểm thử gọi là gì?',
          options: ['Underfitting', 'Overfitting', 'Normalization', 'Gradient Descent'],
          correctOptionIndex: 1,
          explanation: 'Overfitting xảy ra khi mô hình học quá khớp vào nhiễu của tập train nên giảm khả năng tổng quát hóa.'
        },
        {
          questionText: 'Trong bài toán phân loại mất cân bằng dữ liệu, thước đo nào đáng tin cậy hơn Accuracy?',
          options: ['F1-Score', 'Mean Squared Error', 'R-Squared', 'Batch Size'],
          correctOptionIndex: 0,
          explanation: 'F1-Score là trung bình điều hòa giữa Precision và Recall, phản ánh tốt hiệu năng trên dữ liệu mất cân bằng.'
        }
      ]
    });

    await QuizAttempt.create([
      {
        quiz: quiz1._id,
        course: course1._id,
        student: student1._id,
        answers: [1, 2, 1, 2],
        correctCount: 4,
        totalQuestions: 4,
        score: 100,
        submittedAt: new Date(Date.now() - 8 * 60 * 60 * 1000)
      },
      {
        quiz: quiz1._id,
        course: course1._id,
        student: student2._id,
        answers: [1, 2, 0, 2],
        correctCount: 3,
        totalQuestions: 4,
        score: 75,
        submittedAt: new Date(Date.now() - 4 * 60 * 60 * 1000)
      }
    ]);

    console.log('🌱 Đang tạo dữ liệu Hỏi đáp & Thảo luận (Discussions)...');
    await Discussion.create([
      {
        course: course1._id,
        materialId: course1.materials[0]._id.toString(),
        author: student1._id,
        content: 'Thưa cô, khi tổ chức thư mục Backend MERN thì phần kiểm tra quyền (isLocked, role) nên đặt ở Middleware riêng hay trong Controller ạ?',
        replies: [
          {
            author: teacher2._id,
            content: 'Câu hỏi rất hay! Em nên tách hoàn toàn thành authMiddleware (kiểm tra JWT + isLocked) và roleMiddleware (kiểm tra vai trò) để tái sử dụng gọn gàng trên tất cả các routes nhé.',
            createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000)
          },
          {
            author: student2._id,
            content: 'Cảm ơn cô ạ, em cũng áp dụng cách tách 2 middleware như vậy thấy code Controller sạch hơn nhiều!',
            createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
          }
        ]
      },
      {
        course: course1._id,
        materialId: course1.materials[2]._id.toString(),
        author: student4._id,
        content: 'Cho em hỏi JWT có nên lưu mật khẩu người dùng vào Payload không ạ?',
        replies: [
          {
            author: teacher2._id,
            content: 'Tuyệt đối KHÔNG em nhé! Payload của JWT chỉ mã hóa Base64 nên ai cũng giải mã đọc được. Chỉ nên đưa id và role vào Payload thôi.',
            createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000)
          }
        ]
      }
    ]);

    console.log('✅ Khởi tạo dữ liệu mẫu thành công 100%! (11 Users, 4 Categories, 8 Courses, 20 Enrollments, 5 Assignments, 5 Submissions, 2 Quizzes, 2 Discussions)');
  } catch (error) {
    console.error('❌ Lỗi khi khởi tạo dữ liệu mẫu:', error);
  }
};

const autoSeedIfEmpty = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('📦 Cơ sở dữ liệu trống, tự động nạp dữ liệu mẫu ban đầu...');
      await seedData(false);
    }
  } catch (err) {
    console.error('Lỗi kiểm tra auto-seed:', err.message);
  }
};

if (require.main === module) {
  const dotenv = require('dotenv');
  const { connectDB } = require('../config/db');
  dotenv.config();
  connectDB().then(async () => {
    await seedData(true);
    process.exit(0);
  });
}

module.exports = { seedData, autoSeedIfEmpty };
