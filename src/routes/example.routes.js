/**
 * routes/example.routes.js — Example API Routes
 */

import { Router } from 'express';
import * as exampleController from '../controllers/example.controller.js';

const router = Router();

// GET /api/v1/example/test
router.get('/test', exampleController.getTest);

// POST /api/v1/example/test
router.post('/test', exampleController.postTest);

export default router;
