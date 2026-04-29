const mongoose = require('mongoose');

/**
 * Subject Schema — a subject belongs to a class and is taught by a teacher.
 */
const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Subject code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: true,
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    description: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Subject', subjectSchema);
