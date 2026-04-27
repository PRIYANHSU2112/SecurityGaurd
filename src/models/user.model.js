import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },

    dateOfBirth: {
      type: Date,
      default: null,
    },

    phoneNumber: {
      type: String,
      unique: true,
      trim: true,
    },

    email: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },

    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      default: null,
    },

    password: {
      type: String,
      minlength: 6,
      select: false, // never return password in queries by default
    },

    role: {
      type: String,
      enum: ['admin', 'guard', 'client', 'superadmin'],
      default: 'client',
    },

    permissions: {
      type: [String],
      enum: [
        'all',
        'write',
        'delete',
        'manage_users',
        'manage_guards',
        'manage_clients',
        'view_reports',
        'manage_settings',
      ],
      default: ['all'],
    },

    fcmToken: {
      type: String,
      default: null,
    },

    isDisabled: {
      type: Boolean,
      default: false,
    },

    otp: {
      code: { type: String, default: null },
      expiresAt: { type: Date, default: null },
    },
  },
  {
    timestamps: true, // adds createdAt & updatedAt
    versionKey: false,
  }
);

// ─── Indexes ───────────────────────────────────
userSchema.index({ role: 1 });




userSchema.methods.isOtpValid = function (code) {
  if (!this.otp.code || !this.otp.expiresAt) return false;
  return this.otp.code === code && this.otp.expiresAt > new Date();
};


const User = mongoose.model('User', userSchema);

export default User;
