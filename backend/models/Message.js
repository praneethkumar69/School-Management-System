const mongoose = require('mongoose');

/**
 * Message Schema — teacher broadcasts or direct messages to students.
 */
const messageSchema = new mongoose.Schema(
  {
    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // If empty, the message is a class-wide broadcast
    to: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
    },
    subject: {
      type: String,
      required: [true, 'Message subject is required'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Message content is required'],
    },
    isRead: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        readAt: { type: Date, default: Date.now },
      },
    ],
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', messageSchema);
