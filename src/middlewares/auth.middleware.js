
import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import { AppError } from '../errors/AppError.js';

/**
 * Extracts and verifies JWT from "Authorization: Bearer <token>" header.
 */
export const authenticate = (req, _res, next) => {
  const authHeader = req.headers.authorization;

  // 1. Check header exists and has the correct format
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication token required. Please login.', 401);
  }

  const token = authHeader.split(' ')[1];

  try {
    // 2. Verify token — throws if expired or tampered
    const decoded = jwt.verify(token, config.jwt.secret);

    // 3. Attach user payload to request object
    req.user = decoded;

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError('Token has expired. Please login again.', 401);
    }
    throw new AppError('Invalid token. Please login again.', 401);
  }
};


export const authorize = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user?.role)) {
    throw new AppError('You do not have permission to perform this action.', 403);
  }
  next();
};
