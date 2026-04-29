const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User Schema — covers Admin, Teacher, and Student roles.
 * Password is hashed automatically before saving.
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [/\S+@\S+\.\S+/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false, // Never return password in queries by default
    },
    role: {
      type: String,
      enum: ['admin', 'teacher', 'student'],
      default: 'student',
    },
    // Student-specific
    rollNumber: {
      type: String,
      trim: true,
      // sparse: only non-null values are checked for uniqueness.
      // Admins/Teachers with no rollNumber won't conflict with each other.
      sparse: true,
    },
    class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
    // Teacher-specific
    teacherId: {
      type: String,
      trim: true,
      // sparse: only non-null values enforced — students/admins have no teacherId
      sparse: true,
    },
    subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
    // Common
    phone: { type: String },
    address: { type: String },
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    dateOfBirth: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Explicit sparse unique index on rollNumber.
// This guarantees MongoDB enforces uniqueness at the DB level.
userSchema.index({ rollNumber: 1 }, { unique: true, sparse: true });

// Explicit sparse unique index on teacherId.
userSchema.index({ teacherId: 1 }, { unique: true, sparse: true });

// Hash password before save (Mongoose 7+: async hooks don't receive `next`)
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare plain-text password with stored hash
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
