
import bcrypt from 'bcrypt';
import User from '../models/user.model.js';
import { AppError } from '../errors/AppError.js';
import { generateOtp } from '../utils/otp.util.js';
import { sendSmsOtp } from './sms.service.js';
import { generateToken } from '../utils/jwt.util.js';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function validateMobileNumber(phoneNumber) {
  return /^[0-9]{10}$/.test(phoneNumber);
}

function hashPassword(plain) {
  const salt = bcrypt.genSaltSync(10);
  return bcrypt.hashSync(plain, salt);
}

export const sendGuardOtp = async (phoneNumber) => {
  if (!phoneNumber) {
    throw new AppError('Phone number is required', 400);
  }
  if (!validateMobileNumber(phoneNumber)) {
    throw new AppError('Invalid phone number. Must be 10 digits.', 400);
  }

  // Find or auto-register
  let user = await User.findOne({ phoneNumber });
  if (!user) {
    user = await User.create({ phoneNumber, role: 'guard' });
  }

  // Generate OTP
  const otpCode  = generateOtp();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 min

  user.otp = { code: otpCode, expiresAt };
  await user.save();

  // Send SMS (non-blocking in dev)
  if (process.env.NODE_ENV === 'development') {
    console.log(`\n[DEV] OTP for ${phoneNumber}: ${otpCode}\n`);
  }

  try {
    sendSmsOtp(phoneNumber, otpCode);
  } catch (err) {
    if (process.env.NODE_ENV !== 'development') {
      throw new AppError('Failed to send SMS. Please try again later.', 500);
    }
  }

  return { user, otpCode };
};

export const verifyGuardOtp = async (phoneNumber, otp, fcmToken) => {
  if (!phoneNumber || !otp) {
    throw new AppError('Phone number and OTP are required', 400);
  }

  const user = await User.findOne({ phoneNumber });
  if (!user) {
    throw new AppError('User not found. Please request OTP first.', 404);
  }

  if (!user.isOtpValid(otp)) {
    throw new AppError('Invalid or expired OTP', 401);
  }

  // Clear OTP
  user.otp.code      = null;
  user.otp.expiresAt = null;
  if (fcmToken) user.fcmToken = fcmToken;
  await user.save();

  const token = generateToken({ id: user._id, role: user.role });

  return { user, token };
};


export const adminLogin = async (identifier, password, fcmToken) => {
  if (!identifier || !password) {
    throw new AppError('Login credentials and password are required', 400);
  }

  const user = await User.findOne({
    $or: [{ email: identifier }, { phoneNumber: identifier }],
  }).select('+password');

  if (!user) throw new AppError('Invalid credentials', 401);

  const ADMIN_ROLES = ['admin', 'superadmin'];
  if (!ADMIN_ROLES.includes(user.role)) {
    throw new AppError('Access denied. Admin-only login.', 403);
  }

  if (user.isDisabled) {
    throw new AppError('Account is disabled. Please contact support.', 403);
  }

  const isMatch = bcrypt.compareSync(password, user.password);
  if (!isMatch) throw new AppError('Invalid credentials', 401);

  const token = generateToken({ id: user._id, role: user.role });

  if (fcmToken) {
    user.fcmToken = fcmToken;
    await user.save();
  }

  return { user, token };
};



export const createAdminUser = async ({ phoneNumber, email, fullName, role, permissions, password }) => {
  if (!phoneNumber && !email) {
    throw new AppError('Phone number or email is required', 400);
  }

  const existing = await User.findOne({ $or: [{ phoneNumber }, { email }].filter(Boolean) });
  if (existing) throw new AppError('User with this phone/email already exists', 400);

  const hashedPassword = password ? hashPassword(password) : undefined;

  const user = await User.create({
    phoneNumber,
    email,
    fullName,
    role:        role        || 'admin',
    permissions: permissions || ['all'],
    password:    hashedPassword,
  });

  return user;
};


export const listAdminUsers = async () => {
  return User.find({ role: { $in: ['admin', 'superadmin'] } }).lean();
};



export const updateAdminUser = async (id, updates) => {
  const user = await User.findById(id);
  if (!user) throw new AppError('Admin user not found', 404);

  Object.keys(updates).forEach((key) => {
    if (key === 'password') {
      user.password = hashPassword(updates[key]);
    } else {
      user[key] = updates[key];
    }
  });

  await user.save();
  return user;
};


export const deleteAdminUser = async (id) => {
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new AppError('Admin user not found', 404);
};
