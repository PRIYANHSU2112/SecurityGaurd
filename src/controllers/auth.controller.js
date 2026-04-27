/**
 * controllers/auth.controller.js — Thin HTTP Layer
 * ─────────────────────────────────────────────────────────────────────────────
 * No business logic here. Controllers extract req data, call the service,
 * and send the response. All domain rules live in auth.service.js.
 */

import { asyncHandler } from '../utils/asyncHandler.util.js';
import { sendSuccess, sendCreated } from '../utils/response.util.js';
import * as authService from '../services/auth.service.js';


// ─────────────────────────────────────────────────────────────────────────────
// GUARD OTP AUTH
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/send-otp
 * Send OTP to guard's phone number (auto-registers if new).
 */
export const sendOtp = asyncHandler(async (req, res) => {
  await authService.sendGuardOtp(req.body.phoneNumber);

  sendSuccess(res, null, 'OTP sent successfully.');
});


/**
 * POST /api/v1/auth/verify-otp
 * Verify OTP and return JWT.
 */
export const verifyOtp = asyncHandler(async (req, res) => {
  const { phoneNumber, otp, fcmToken } = req.body;
  const { user, token } = await authService.verifyGuardOtp(phoneNumber, otp, fcmToken);

  sendSuccess(res, {
    user: {
      id:          user._id,
      phoneNumber: user.phoneNumber,
      fullName:    user.fullName,
      role:        user.role,
      permissions: user.permissions,
    },
    token,
  }, 'OTP verified. Login successful.');
});


// ─────────────────────────────────────────────────────────────────────────────
// ADMIN AUTH
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/admin-login
 * Password-based login for admin / superadmin accounts.
 */
export const adminLogin = asyncHandler(async (req, res) => {
  const { identifier, password, fcmToken } = req.body;
  const { user, token } = await authService.adminLogin(identifier, password, fcmToken);

  sendSuccess(res, {
    user: {
      id:          user._id,
      fullName:    user.fullName,
      email:       user.email,
      phoneNumber: user.phoneNumber,
      role:        user.role,
      permissions: user.permissions,
    },
    token,
  }, 'Login successful.');
});


// ─────────────────────────────────────────────────────────────────────────────
// ADMIN USER MANAGEMENT
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/admin-create
 * Create a new admin or sub-admin account.
 */
export const createAdminAndSubAdmin = asyncHandler(async (req, res) => {
  const user = await authService.createAdminUser(req.body);
  sendCreated(res, { user }, 'Admin user created successfully.');
});


/**
 * GET /api/v1/auth/admin-list
 * List all admin / superadmin users.
 */
export const getAllAdminUsers = asyncHandler(async (req, res) => {
  const users = await authService.listAdminUsers();
  sendSuccess(res, { users, results: users.length }, 'Admin users fetched successfully.');
});


/**
 * PUT /api/v1/auth/admin-update/:id
 * Update an admin user's details (including password).
 */
export const updateAdminUser = asyncHandler(async (req, res) => {
  const user = await authService.updateAdminUser(req.params.id, req.body);
  sendSuccess(res, { user }, 'Admin user updated successfully.');
});


/**
 * DELETE /api/v1/auth/admin-delete/:id
 * Hard-delete an admin user.
 */
export const deleteAdminUser = asyncHandler(async (req, res) => {
  await authService.deleteAdminUser(req.params.id);
  sendSuccess(res, null, 'Admin user deleted successfully.');
});
