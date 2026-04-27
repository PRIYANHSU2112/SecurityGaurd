/**
 * middlewares/errorHandler.middleware.js — Global Error Handler
 * ─────────────────────────────────────────────────────────────
 * Express error-handling middleware (4 arguments).
 * All errors thrown/passed in the app land here.
 *
 * Rules:
 *  - Operational errors (AppError) → send clean JSON message
 *  - Non-operational / unknown errors → log details, send generic message
 *  - Stack traces only logged in development
 */

import config from '../config/index.js';

export const errorHandler = (err, req, res, next) => {
  // Default values if not set by AppError
  err.statusCode = err.statusCode || 500;
  err.status     = err.status     || 'error';

  const isDev  = config.env === 'development';
  const isProd = config.env === 'production';

  // ── Development: full details ──────────────
  if (isDev) {
    return res.status(err.statusCode).json({
      status:     err.status,
      message:    err.message,
      stack:      err.stack,
      error:      err,
    });
  }

  // ── Production: safe output only ──────────
  if (isProd) {
    // Trusted, operational error — show message to user
    if (err.isOperational) {
      return res.status(err.statusCode).json({
        status:  err.status,
        message: err.message,
      });
    }

    // Unknown / programming error — log it, hide details from user
    console.error('💥 UNHANDLED ERROR:', err);
    return res.status(500).json({
      status:  'error',
      message: 'Something went wrong. Please try again later.',
    });
  }
};
