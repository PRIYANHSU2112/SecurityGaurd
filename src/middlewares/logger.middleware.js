/**
 * middlewares/logger.middleware.js — HTTP Request Logger
 * ─────────────────────────────────────────────────────
 * Uses Morgan to log each incoming request.
 *  - Development: "dev" format (colorized, concise)
 *  - Production:  "combined" format (full Apache-style log)
 */

import morgan from 'morgan';
import config from '../config/index.js';

const format = config.env === 'development' ? 'dev' : 'combined';

export const requestLogger = morgan(format);
