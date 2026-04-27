/**
 * utils/jwt.util.js — JWT Token Utilities
 * ─────────────────────────────────────────────────
 * Wraps jsonwebtoken sign and verify for reuse across the app.
 */

import jwt from 'jsonwebtoken';
import config from '../config/index.js';

/**
 * Generate a signed JWT token.
 * @param {object} payload - Data to embed in the token
 * @returns {string} Signed JWT token
 */
export const generateToken = (payload) => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
};

/**
 * Verify and decode a JWT token.
 * @param {string} token
 * @returns {object} Decoded payload
 * @throws {Error} If token is invalid or expired
 */
export const verifyToken = (token) => {
  return jwt.verify(token, config.jwt.secret);
};
