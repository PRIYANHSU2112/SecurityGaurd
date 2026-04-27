/**
 * middlewares/helmet.middleware.js — Security Headers
 * ─────────────────────────────────────────────────────
 * Helmet sets various HTTP response headers to protect the API:
 *  - X-DNS-Prefetch-Control
 *  - X-Frame-Options (clickjacking protection)
 *  - X-Content-Type-Options (MIME sniffing)
 *  - Strict-Transport-Security (HTTPS enforcement)
 *  - Content-Security-Policy
 *  - and more...
 */

import helmet from 'helmet';

export const helmetMiddleware = helmet({
  // Only send Referrer-Policy header for same origin
  referrerPolicy: { policy: 'same-origin' },
  // Disable iframe embedding from other origins
  frameguard: { action: 'deny' },
});
