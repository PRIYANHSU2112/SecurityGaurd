/**
 * utils/asyncHandler.util.js — Async Controller Wrapper
 * ─────────────────────────────────────────────────────
 * Wraps async route handlers to automatically forward
 * any thrown errors to next() → global error handler.
 *
 * Without this, you'd need try/catch in every controller.
 *
 * Usage:
 *   router.get('/route', asyncHandler(controller.method));
 */

/**
 * @param {Function} fn - Async express route handler
 * @returns Express middleware that catches async errors
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
