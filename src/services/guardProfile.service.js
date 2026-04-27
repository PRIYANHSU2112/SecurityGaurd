

import User from '../models/user.model.js';
import GuardProfile, { idDocumentStatus } from '../models/guardProfile.model.js';
import { AppError } from '../errors/AppError.js';
import { cacheGet, cacheSet, cacheDel, redisClient } from '../redis/redisClient.js';

// ─── Cache Key Helpers ────────────────────────────────────────────────────────
export const CACHE_KEYS = {
  guardProfile:   (userId)     => `guard:profile:${userId}`,
  guardById:      (profileId)  => `admin:guard:${profileId}`,
  guardFull:      (profileId)  => `admin:guard:full:${profileId}`,
  guardListGlob:  ()           => 'admin:guards:list:*',
  guardList:      (query)      => `admin:guards:list:${JSON.stringify(query)}`,
};


export const invalidateGuardListCache = async () => {
  try {
    if (!redisClient) return;
    let cursor = '0';
    do {
      const [newCursor, keys] = await redisClient.scan(
        cursor, 'MATCH', CACHE_KEYS.guardListGlob(), 'COUNT', 100
      );
      cursor = newCursor;
      if (keys.length) await redisClient.del(...keys);
    } while (cursor !== '0');
  } catch (_) {
    // silently skip on Redis errors
  }
};


export const createGuardProfile = async (userId, body) => {
  const user = await User.findById(userId);
  if (!user || user.role !== 'guard') {
    throw new AppError('Only guards can create a guard profile.', 403);
  }

  const {
    cityId,
    experienceYears,
    specialization,
    currentAddress,
    emergencyContact,
    latitude,
    longitude,
  } = body;

  const profile = await GuardProfile.findOneAndUpdate(
    { userId },
    {
      $setOnInsert: { userId },
      $set: {
        ...(cityId           !== undefined && { cityId }),
        ...(experienceYears  !== undefined && { experienceYears }),
        ...(specialization   !== undefined && { specialization }),
        ...(currentAddress   !== undefined && { currentAddress }),
        ...(emergencyContact !== undefined && { emergencyContact }),
        ...(latitude         !== undefined && { latitude }),
        ...(longitude        !== undefined && { longitude }),
      },
    },
    { new: true, upsert: true, runValidators: true }
  ).populate('userId', 'fullName phoneNumber email gender dateOfBirth');

  // Bust the guard's own profile cache
  await cacheDel(CACHE_KEYS.guardProfile(userId));

  return profile;
};


export const updateGuardProfile = async (userId, updates) => {
  // Purge any admin-controlled fields the guard must not touch
  const BLOCKED = ['kycStatus', 'disable', 'kycRejectionReason', 'bankKycVerifiedAt', 'idDocument', 'selfie'];
  BLOCKED.forEach((field) => delete updates[field]);

  const profile = await GuardProfile.findOneAndUpdate(
    { userId },
    { $set: updates },
    { new: true, runValidators: true }
  ).populate('userId', 'fullName phoneNumber email gender dateOfBirth');

  if (!profile) {
    throw new AppError('Guard profile not found. Please create your profile first.', 404);
  }

  await cacheDel(CACHE_KEYS.guardProfile(userId));

  return profile;
};


/**
 * Fetch the guard's own profile (Redis cache → MongoDB fallback).
 *
 * @param {string} userId
 * @returns {{ profile: GuardProfile, fromCache: boolean }}
 */
export const getOwnProfile = async (userId) => {
  const cacheKey = CACHE_KEYS.guardProfile(userId);

  const cached = await cacheGet(cacheKey);
  if (cached) return { profile: cached, fromCache: true };

  const profile = await GuardProfile.findOne({ userId })
    .populate('userId', 'fullName phoneNumber email gender dateOfBirth isDisabled')
    .populate('cityId', 'name');

  if (!profile) {
    throw new AppError('Guard profile not found. Please create your profile first.', 404);
  }

  await cacheSet(cacheKey, profile, 300); // 5 min TTL

  return { profile, fromCache: false };
};



/**
 * List guards with search, filter, sort & pagination.
 *
 * @param {object} queryParams - Express req.query
 * @returns {{ guards, pagination }}
 */
export const listAllGuards = async (queryParams) => {
  const {
    page        = 1,
    limit       = 10,
    search      = '',
    kycStatus,
    disable,
    isAvailable,
    cityId,
    sortBy      = 'createdAt',
    sortOrder   = 'desc',
  } = queryParams;

  const pageNum  = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
  const skip     = (pageNum - 1) * limitNum;

  // ── Cache ────────────────────────────────────────────────────────────────
  const cacheKey = CACHE_KEYS.guardList(queryParams);
  const cached   = await cacheGet(cacheKey);
  if (cached) return { ...cached, fromCache: true };

  // ── Step 1 : Resolve matching User IDs from search term ─────────────────
  const userFilter = { role: 'guard' };
  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    userFilter.$or = [{ fullName: regex }, { phoneNumber: regex }, { email: regex }];
  }

  const matchingUsers    = await User.find(userFilter).select('_id').lean();
  const matchingUserIds  = matchingUsers.map((u) => u._id);

  // ── Step 2 : Build GuardProfile filter ──────────────────────────────────
  const profileFilter = { userId: { $in: matchingUserIds } };

  if (kycStatus && ['PENDING', 'VERIFIED', 'REJECTED'].includes(kycStatus.toUpperCase())) {
    profileFilter.kycStatus = kycStatus.toUpperCase();
  }
  if (disable !== undefined && disable !== '') {
    profileFilter.disable = disable === 'true' || disable === true;
  }
  if (isAvailable !== undefined && isAvailable !== '') {
    profileFilter.isAvailable = isAvailable === 'true' || isAvailable === true;
  }
  if (cityId) {
    profileFilter.cityId = cityId;
  }

  // ── Step 3 : Whitelisted sort ────────────────────────────────────────────
  const ALLOWED_SORT = ['createdAt', 'rating', 'experienceYears', 'totalBookings', 'updatedAt'];
  const sortField     = ALLOWED_SORT.includes(sortBy) ? sortBy : 'createdAt';
  const sortDir       = sortOrder === 'asc' ? 1 : -1;

  // ── Step 4 : Parallel count + data query ─────────────────────────────────
  const [total, guards] = await Promise.all([
    GuardProfile.countDocuments(profileFilter),
    GuardProfile.find(profileFilter)
      .populate('userId', 'fullName phoneNumber email gender dateOfBirth isDisabled')
      .populate('cityId', 'name')
      .sort({ [sortField]: sortDir })
      .skip(skip)
      .limit(limitNum)
      .lean(),
  ]);

  const result = {
    guards,
    pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
  };

  await cacheSet(cacheKey, result, 60); // 60 s TTL

  return { ...result, fromCache: false };
};


/**
 * Fetch a single guard profile by GuardProfile._id.
 *
 * @param {string} profileId
 * @returns {{ guard: GuardProfile, fromCache: boolean }}
 */
export const getGuardProfileById = async (profileId) => {
  const cacheKey = CACHE_KEYS.guardById(profileId);

  const cached = await cacheGet(cacheKey);
  if (cached) return { guard: cached, fromCache: true };

  const guard = await GuardProfile.findById(profileId)
    .populate('userId', 'fullName phoneNumber email gender dateOfBirth isDisabled permissions role')
    .populate('cityId', 'name');

  if (!guard) throw new AppError('Guard profile not found.', 404);

  await cacheSet(cacheKey, guard, 120); // 2 min

  return { guard, fromCache: false };
};


/**
 * Fetch a guard's COMPLETE merged profile (User + GuardProfile).
 *
 * @param {string} profileId
 * @returns {{ guard: GuardProfile, fromCache: boolean }}
 */
export const getGuardFullProfileById = async (profileId) => {
  const cacheKey = CACHE_KEYS.guardFull(profileId);

  const cached = await cacheGet(cacheKey);
  if (cached) return { guard: cached, fromCache: true };

  const guard = await GuardProfile.findById(profileId)
    .populate({
      path: 'userId',
      select: 'fullName phoneNumber email gender dateOfBirth isDisabled role permissions createdAt',
    })
    .populate('cityId', 'name')
    .lean();

  if (!guard) throw new AppError('Guard profile not found.', 404);

  await cacheSet(cacheKey, guard, 120);

  return { guard, fromCache: false };
};


/**
 * Admin approves or rejects a guard's ID document.
 *
 * @param {string} profileId
 * @param {string} status   - 'VERIFIED' | 'REJECTED'
 * @param {string} [reason] - Rejection reason (required when REJECTED)
 * @returns {GuardProfile}
 */
export const verifyDocument = async (profileId, status, reason) => {
  const allowedStatuses = Object.values(idDocumentStatus); // ['PENDING', 'VERIFIED', 'REJECTED']

  if (!status || !allowedStatuses.includes(status.toUpperCase())) {
    throw new AppError(`Status must be one of: ${allowedStatuses.join(', ')}`, 400);
  }

  const guard = await GuardProfile.findById(profileId);
  if (!guard) throw new AppError('Guard profile not found.', 404);

  guard.idDocument.status = status.toUpperCase();

  if (status.toUpperCase() === idDocumentStatus.verified) {
    guard.idDocument.profileVerificetionCompleted = true;
    guard.idDocument.rejectionReason = null; // clear any previous rejection
  }

  if (status.toUpperCase() === idDocumentStatus.rejected) {
    if (!reason) throw new AppError('Rejection reason is required when rejecting a document.', 400);
    guard.idDocument.rejectionReason = reason;
  }

  await guard.save();

  // Bust all related caches
  await Promise.all([
    cacheDel(CACHE_KEYS.guardById(profileId)),
    cacheDel(CACHE_KEYS.guardFull(profileId)),
    cacheDel(CACHE_KEYS.guardProfile(guard.userId.toString())),
    invalidateGuardListCache(),
  ]);

  return guard;
};


/**
 * Admin updates the overall KYC status of a guard.
 *
 * @param {string} profileId
 * @param {string} kycStatus - 'PENDING' | 'VERIFIED' | 'REJECTED'
 * @param {string} [reason]  - Required when REJECTED
 * @returns {GuardProfile}
 */
export const updateGuardKycStatus = async (profileId, kycStatus, reason) => {
  const ALLOWED = ['PENDING', 'VERIFIED', 'REJECTED'];

  if (!kycStatus || !ALLOWED.includes(kycStatus.toUpperCase())) {
    throw new AppError(`kycStatus must be one of: ${ALLOWED.join(', ')}`, 400);
  }

  const guard = await GuardProfile.findById(profileId);
  if (!guard) throw new AppError('Guard profile not found.', 404);

  guard.kycStatus = kycStatus.toUpperCase();

  if (kycStatus.toUpperCase() === 'VERIFIED') {
    guard.bankKycVerifiedAt   = new Date();
    guard.kycRejectionReason  = null;
  }

  if (kycStatus.toUpperCase() === 'REJECTED') {
    if (!reason) throw new AppError('Rejection reason is required when rejecting KYC.', 400);
    guard.kycRejectionReason = reason;
  }

  await guard.save();

  // TODO: fire FCM notification → guard notified of KYC result
  // await notificationService.send(guard.userId, { title: 'KYC Update', body: `Your KYC is ${kycStatus}` });

  await Promise.all([
    cacheDel(CACHE_KEYS.guardById(profileId)),
    cacheDel(CACHE_KEYS.guardFull(profileId)),
    cacheDel(CACHE_KEYS.guardProfile(guard.userId.toString())),
    invalidateGuardListCache(),
  ]);

  return guard;
};


/**
 * Admin enables or disables a guard account.
 * Syncs `User.isDisabled` so the guard cannot log in when disabled.
 *
 * @param {string}  profileId
 * @param {boolean|undefined} disableValue - Explicit value; undefined = toggle
 * @returns {{ guard: GuardProfile, action: string }}
 */
export const toggleDisableGuard = async (profileId, disableValue) => {
  const guard = await GuardProfile.findById(profileId);
  if (!guard) throw new AppError('Guard profile not found.', 404);

  const newValue = disableValue !== undefined ? Boolean(disableValue) : !guard.disable;
  guard.disable  = newValue;
  await guard.save();

  // Keep User account in sync
  await User.findByIdAndUpdate(guard.userId, { isDisabled: newValue });

  await Promise.all([
    cacheDel(CACHE_KEYS.guardById(profileId)),
    cacheDel(CACHE_KEYS.guardFull(profileId)),
    cacheDel(CACHE_KEYS.guardProfile(guard.userId.toString())),
    invalidateGuardListCache(),
  ]);

  return { guard, action: newValue ? 'disabled' : 'enabled' };
};


/**
 * Admin hard-deletes a guard profile (optionally the linked User too).
 *
 * @param {string}  profileId
 * @param {boolean} removeUser - Also delete the User document
 */
export const removeGuard = async (profileId, removeUser = false) => {
  const guard = await GuardProfile.findById(profileId);
  if (!guard) throw new AppError('Guard profile not found.', 404);

  const { userId } = guard;

  await GuardProfile.findByIdAndDelete(profileId);
  if (removeUser) await User.findByIdAndDelete(userId);

  await Promise.all([
    cacheDel(CACHE_KEYS.guardById(profileId)),
    cacheDel(CACHE_KEYS.guardFull(profileId)),
    cacheDel(CACHE_KEYS.guardProfile(userId.toString())),
    invalidateGuardListCache(),
  ]);
};
