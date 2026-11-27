const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const Course = require('../models/Course');

// @desc    Get all quizzes for a course
// @route   GET /api/quizzes/course/:courseId
// @access  Private
const getCourseQuizzes = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const quizzes = await Quiz.find({ course: courseId })
      .populate('teacher', 'name avatar')
      .sort({ createdAt: -1 })
      .lean();

    const isPrivileged = req.user.role === 'teacher' || req.user.role === 'admin';

    const enrichedQuizzes = await Promise.all(
      quizzes.map(async (quiz) => {
        if (isPrivileged) {
          const attemptsCount = await QuizAttempt.countDocuments({ quiz: quiz._id });
          return { ...quiz, attemptsCount };
        }

        // For students: check latest attempt
        const myAttempt = await QuizAttempt.findOne({
          quiz: quiz._id,
          student: req.user._id
        })
          .sort({ submittedAt: -1 })
          .lean();

        // Hide correct answers unless student has already submitted an attempt
        const sanitizedQuestions = quiz.questions.map((q) => {
          if (myAttempt) return q;
          return {
            _id: q._id,
            questionText: q.questionText,
            options: q.options
          };
        });

        return {
          ...quiz,
          questions: sanitizedQuestions,
          myAttempt: myAttempt || null
        };
      })
    );

    res.status(200).json({
      success: true,
      quizzes: enrichedQuizzes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new quiz
// @route   POST /api/quizzes
// @access  Private (Teacher/Admin)
const createQuiz = async (req, res, next) => {
  try {
    const { courseId, title, description, timeLimitMinutes, questions } = req.body;

    if (!courseId || !title || !Array.isArray(questions) || questions.length === 0) {
      res.status(400);
      throw new Error('Vui lòng nhập đầy đủ khóa học, tiêu đề và ít nhất 1 câu hỏi');
    }

    const course = await Course.findById(courseId);
    if (!course) {
      res.status(404);
      throw new Error('Không tìm thấy khóa học');
    }

    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Bạn không có quyền tạo bài kiểm tra cho khóa học này');
    }

    const quiz = await Quiz.create({
      course: courseId,
      teacher: req.user._id,
      title,
      description: description || '',
      timeLimitMinutes: Number(timeLimitMinutes) || 15,
      questions
    });

    res.status(201).json({
      success: true,
      message: 'Tạo bài kiểm tra trắc nghiệm thành công',
      quiz
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit quiz attempt and auto-grade
// @route   POST /api/quizzes/:id/submit
// @access  Private (Student)
const submitQuizAttempt = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { answers } = req.body;

    const quiz = await Quiz.findById(id);
    if (!quiz) {
      res.status(404);
      throw new Error('Không tìm thấy bài kiểm tra');
    }

    const submittedAnswers = Array.isArray(answers) ? answers : [];
    let correctCount = 0;
    const totalQuestions = quiz.questions.length;

    quiz.questions.forEach((q, idx) => {
      if (Number(submittedAnswers[idx]) === Number(q.correctOptionIndex)) {
        correctCount += 1;
      }
    });

    const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    const attempt = await QuizAttempt.create({
      quiz: quiz._id,
      course: quiz.course,
      student: req.user._id,
      answers: submittedAnswers,
      correctCount,
      totalQuestions,
      score,
      submittedAt: new Date()
    });

    res.status(201).json({
      success: true,
      message: `Nộp bài thành công! Bạn đạt ${score}/100 điểm (${correctCount}/${totalQuestions} câu đúng)`,
      attempt,
      questionsWithAnswers: quiz.questions
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all student attempts for a quiz
// @route   GET /api/quizzes/:id/attempts
// @access  Private (Teacher/Admin)
const getQuizAttempts = async (req, res, next) => {
  try {
    const attempts = await QuizAttempt.find({ quiz: req.params.id })
      .populate('student', 'name email avatar')
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      attempts
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a quiz
// @route   DELETE /api/quizzes/:id
// @access  Private (Teacher/Admin)
const deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      res.status(404);
      throw new Error('Không tìm thấy bài kiểm tra');
    }

    if (quiz.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Bạn không có quyền xóa bài kiểm tra này');
    }

    await QuizAttempt.deleteMany({ quiz: quiz._id });
    await quiz.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Đã xóa bài kiểm tra thành công'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCourseQuizzes,
  createQuiz,
  submitQuizAttempt,
  getQuizAttempts,
  deleteQuiz
};
