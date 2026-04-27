import express from 'express';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import * as guardController from '../controllers/guard.controller.js';

const router = express.Router();


router.post(
  '/profile',
  authenticate,
  authorize('guard'),
  guardController.createGuard
);


router.put(
  '/profile',
  authenticate,
  authorize('guard'),
  guardController.updateGuard
);


router.get(
  '/profile/me',
  authenticate,
  authorize('guard'),
  guardController.getMyProfile
);



router.get(
  '/admin/guards',
  authenticate,
  authorize('admin', 'superadmin'),
  guardController.getAllGuards
);


router.get(
  '/admin/guards/:id',
  authenticate,
  authorize('admin', 'superadmin'),
  guardController.getGuardById
);


router.get(
  '/admin/guards/:id/profile',
  authenticate,
  authorize('admin', 'superadmin'),
  guardController.getGuardFullProfile
);


router.patch(
  '/admin/guards/:id/verify-document',
  authenticate,
  authorize('admin', 'superadmin'),
  guardController.verifyGuardDocument
);


router.patch(
  '/admin/guards/:id/kyc-status',
  authenticate,
  authorize('admin', 'superadmin'),
  guardController.updateKycStatus
);


router.patch(
  '/admin/guards/:id/toggle-disable',
  authenticate,
  authorize('admin', 'superadmin'),
  guardController.toggleGuardDisable
);


router.delete(
  '/admin/guards/:id',
  authenticate,
  authorize('superadmin'),
  guardController.deleteGuard
);

export default router;
