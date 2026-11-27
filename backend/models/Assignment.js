const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Khóa học là bắt buộc']
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    title: {
      type: String,
      required: [true, 'Vui lòng nhập tiêu đề bài tập'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Vui lòng nhập mô tả yêu cầu bài tập']
    },
    dueDate: {
      type: Date,
      required: [true, 'Vui lòng chọn hạn nộp bài']
    },
    maxScore: {
      type: Number,
      default: 100,
      min: 1
    },
    attachmentUrl: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Assignment', assignmentSchema);
