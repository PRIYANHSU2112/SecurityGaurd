/**
 * middlewares/rateLimiter.middleware.js — Rate Limiting
 * ─────────────────────────────────────────────────────
 * Limits repeated requests from the same IP to prevent abuse.
 * Configured via env vars: RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX
 *
 * Window: 15 minutes (default)
 * Max:    100 requests per window (default)
 */

import rateLimit from 'express-rate-limit';
import config from '../config/index.js';

export const rateLimiter = rateLimit({
  windowMs:         config.rateLimit.windowMs,
  max:              config.rateLimit.max,
  standardHeaders:  true,    // Return rate limit info in `RateLimit-*` headers
  legacyHeaders:    false,   // Disable the deprecated `X-RateLimit-*` headers
  message: {
    status:  'fail',
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
  },
});
