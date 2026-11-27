const mongoose = require('mongoose');

const replySchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: [true, 'Vui lòng nhập nội dung phản hồi'],
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const discussionSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },
    materialId: {
      type: String,
      default: 'general'
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: [true, 'Vui lòng nhập câu hỏi hoặc nội dung thảo luận'],
      trim: true
    },
    replies: [replySchema]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Discussion', discussionSchema);
