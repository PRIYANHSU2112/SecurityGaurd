/**
 * utils/response.util.js — Standardized API Response Helpers
 * ─────────────────────────────────────────────────────────────
 * Always return consistent JSON shape from controllers.
 *
 * Success:  { success: true,  data: {...},  message: '...' }
 * Error:    { success: false, message: '...' }       ← handled by errorHandler
 */

/**
 * Send a success response.
 * @param {import('express').Response} res
 * @param {*}      data        - Payload to send
 * @param {string} message     - Human-readable message
 * @param {number} statusCode  - HTTP status code (default 200)
 */
export const sendSuccess = (res, data = null, message = 'Success', statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Send a 201 Created response.
 * @param {import('express').Response} res
 * @param {*}      data
 * @param {string} message
 */
export const sendCreated = (res, data, message = 'Resource created successfully') => {
  sendSuccess(res, data, message, 201);
};
