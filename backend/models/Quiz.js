const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: [true, 'Vui lòng nhập nội dung câu hỏi'],
    trim: true
  },
  options: {
    type: [String],
    validate: {
      validator: function (arr) {
        return Array.isArray(arr) && arr.length >= 2;
      },
      message: 'Mỗi câu hỏi cần tối thiểu 2 lựa chọn'
    }
  },
  correctOptionIndex: {
    type: Number,
    required: [true, 'Vui lòng chọn đáp án đúng'],
    min: 0
  },
  explanation: {
    type: String,
    default: ''
  }
});

const quizSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    title: {
      type: String,
      required: [true, 'Vui lòng nhập tiêu đề bài kiểm tra'],
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    timeLimitMinutes: {
      type: Number,
      default: 15,
      min: 1,
      max: 180
    },
    questions: {
      type: [questionSchema],
      validate: {
        validator: function (arr) {
          return Array.isArray(arr) && arr.length >= 1;
        },
        message: 'Bài kiểm tra phải có ít nhất 1 câu hỏi'
      }
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Quiz', quizSchema);
