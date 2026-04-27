import { asyncHandler } from '../utils/asyncHandler.util.js';
import { sendSuccess, sendCreated } from '../utils/response.util.js';
import * as guardService from '../services/guardProfile.service.js';



export const createGuard = asyncHandler(async (req, res) => {
  const profile = await guardService.createGuardProfile(req.user.id, req.body);
  sendCreated(res, { profile }, 'Guard profile created/updated successfully.');
});



export const updateGuard = asyncHandler(async (req, res) => {
  const profile = await guardService.updateGuardProfile(req.user.id, req.body);
  sendSuccess(res, { profile }, 'Profile updated successfully.');
});



export const getMyProfile = asyncHandler(async (req, res) => {
  const { profile, fromCache } = await guardService.getOwnProfile(req.user.id);
  const message = fromCache ? 'Profile fetched (cache).' : 'Profile fetched successfully.';
  sendSuccess(res, { profile }, message);
});



export const getAllGuards = asyncHandler(async (req, res) => {
  const result = await guardService.listAllGuards(req.query);
  const message = result.fromCache ? 'Guards fetched (cache).' : 'Guards fetched successfully.';
  sendSuccess(res, result, message);
});



export const getGuardById = asyncHandler(async (req, res) => {
  const { guard, fromCache } = await guardService.getGuardProfileById(req.params.id);
  const message = fromCache ? 'Guard fetched (cache).' : 'Guard fetched successfully.';
  sendSuccess(res, { guard }, message);
});


export const getGuardFullProfile = asyncHandler(async (req, res) => {
  const { guard, fromCache } = await guardService.getGuardFullProfileById(req.params.id);
  const message = fromCache ? 'Guard full profile fetched (cache).' : 'Guard full profile fetched.';
  sendSuccess(res, { guard }, message);
});


/**
 * PATCH /api/v1/guard/admin/guards/:id/verify-document
 * Admin approves or rejects a guard's ID document.
 * Body: { status: 'VERIFIED' | 'REJECTED', reason?: string }
 */
export const verifyGuardDocument = asyncHandler(async (req, res) => {
  const { status, reason } = req.body;
  const guard = await guardService.verifyDocument(req.params.id, status, reason);
  sendSuccess(res, { guard }, 'Guard document status updated.');
});


/**
 * PATCH /api/v1/guard/admin/guards/:id/kyc-status
 * Admin sets the overall KYC status of a guard.
 * Body: { kycStatus: 'PENDING' | 'VERIFIED' | 'REJECTED', reason?: string }
 */
export const updateKycStatus = asyncHandler(async (req, res) => {
  const { kycStatus, reason } = req.body;
  const guard = await guardService.updateGuardKycStatus(req.params.id, kycStatus, reason);
  sendSuccess(res, { guard }, `KYC status updated to ${kycStatus.toUpperCase()}.`);
});


/**
 * PATCH /api/v1/guard/admin/guards/:id/toggle-disable
 * Admin enables / disables a guard (syncs User.isDisabled too).
 * Body: { disable: true | false }  — omit body to auto-toggle.
 */
export const toggleGuardDisable = asyncHandler(async (req, res) => {
  const disableValue = req.body?.disable !== undefined ? req.body.disable : undefined;
  const { guard, action } = await guardService.toggleDisableGuard(req.params.id, disableValue);
  sendSuccess(res, { guard }, `Guard account ${action} successfully.`);
});


/**
 * DELETE /api/v1/guard/admin/guards/:id
 * Hard-deletes a guard profile (superadmin only).
 * Query: ?deleteUser=true  → also removes the linked User document.
 */
export const deleteGuard = asyncHandler(async (req, res) => {
  const removeUser = req.query.deleteUser === 'true';
  await guardService.removeGuard(req.params.id, removeUser);
  sendSuccess(res, null, 'Guard deleted successfully.');
});
