/**
 * errors/AppError.js — Custom Application Error
 * ─────────────────────────────────────────────
 * Extend the native Error class so we can attach:
 *  - HTTP statusCode
 *  - isOperational flag (true = expected error, false = programmer bug)
 *
 * Usage:
 *   throw new AppError('User not found', 404);
 */

export class AppError extends Error {
  /**
   * @param {string} message     - Human-readable error message
   * @param {number} statusCode  - HTTP status code (default 500)
   */
  constructor(message, statusCode = 500) {
    super(message);

    this.statusCode    = statusCode;
    this.status        = statusCode >= 400 && statusCode < 500 ? 'fail' : 'error';
    this.isOperational = true; // trusted error — safe to expose to client

    // Capture stack trace (excludes constructor call from trace)
    Error.captureStackTrace(this, this.constructor);
  }
}
