import express from 'express';
import * as authController from '../controllers/auth.controller.js';

import { authenticate, authorize } from '../middlewares/auth.middleware.js';

const router = express.Router();

// ─── Public Auth Routes ──────────────────────────
router.post('/send-otp',      authController.sendOtp);   // otp send and register
router.post('/verify-otp',    authController.verifyOtp); // otp verify and login
router.post('/admin-login',   authController.adminLogin); // password based admin login

// ─── Admin Management (Protected) ────────────────
// router.use(authenticate);

router.post('/admin-create', authenticate, authorize('superadmin', 'admin'), authController.createAdminAndSubAdmin);


router.get('/admin-list', authController.getAllAdminUsers);

router.put('/admin-update/:id', authController.updateAdminUser);
router.delete('/admin-delete/:id', authController.deleteAdminUser);



export default router;
