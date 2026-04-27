/**
 * middlewares/notFound.middleware.js — 404 Handler
 * ─────────────────────────────────────────────────
 * Catches any request that doesn't match a registered route.
 * Must be placed AFTER all route definitions.
 */

import { AppError } from '../errors/AppError.js';

export const notFoundHandler = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};
