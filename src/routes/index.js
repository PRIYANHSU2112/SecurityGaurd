/**
 * routes/index.js — (Optional) Centralized Route Registry
 * ─────────────────────────────────────────────────────────────
 * If you prefer to register all routes from one file instead of
 * mounting them directly in app.js, use this pattern.
 *
 * Usage in app.js:
 *   import { registerRoutes } from './routes/index.js';
 *   registerRoutes(app);
 */
import exampleRoutes from './example.routes.js';
import authRoutes from './auth.routes.js';
import guardRoutes from './guard.routes.js';

/**
 * @param {import('express').Application} app
 */
export const registerRoutes = (app) => {
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/example', exampleRoutes);

  // Guard-side: /api/v1/guard/*
  // Admin-side: /api/v1/guard/admin/guards/*
  app.use('/api/v1/guard', guardRoutes);
};
