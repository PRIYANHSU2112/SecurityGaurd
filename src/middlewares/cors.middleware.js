/**
 * middlewares/cors.middleware.js — CORS Configuration
 * ─────────────────────────────────────────────────────
 * Controls which origins can access the API.
 * Configured via CORS_ORIGIN env variable.
 */

import cors from 'cors';
import config from '../config/index.js';

export const corsMiddleware = cors({
  origin: config.corsOrigin,        // e.g. 'http://localhost:3000' or '*'
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,                // allow cookies / auth headers
});
