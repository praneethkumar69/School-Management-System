const mongoose = require('mongoose');

/**
 * Mark Schema — stores exam marks for a student in a subject.
 */
const markSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },
    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Teacher
    },
    examType: {
      type: String,
      enum: ['quiz', 'midterm', 'final', 'assignment'],
      required: true,
    },
    marksObtained: {
      type: Number,
      required: true,
      min: 0,
    },
    totalMarks: {
      type: Number,
      required: true,
      min: 1,
    },
    grade: {
      type: String,
      enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'],
    },
    remarks: { type: String },
  },
  { timestamps: true }
);

// Auto-calculate grade before saving
markSchema.pre('save', function (next) {
  const percentage = (this.marksObtained / this.totalMarks) * 100;
  if (percentage >= 95) this.grade = 'A+';
  else if (percentage >= 85) this.grade = 'A';
  else if (percentage >= 75) this.grade = 'B+';
  else if (percentage >= 65) this.grade = 'B';
  else if (percentage >= 55) this.grade = 'C+';
  else if (percentage >= 45) this.grade = 'C';
  else if (percentage >= 35) this.grade = 'D';
  else this.grade = 'F';
  next();
});

module.exports = mongoose.model('Mark', markSchema);
