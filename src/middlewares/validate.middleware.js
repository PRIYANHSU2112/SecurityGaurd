/**
 * middlewares/validate.middleware.js — Joi Request Validation
 * ─────────────────────────────────────────────────────────────
 * Generic factory: accepts a Joi schema and returns a middleware
 * that validates req.body. Throws AppError (400) on failure.
 *
 * Usage:
 *   import { validate } from '../middlewares/validate.middleware.js';
 *   import { loginSchema } from '../validators/auth.validator.js';
 *   router.post('/login', validate(loginSchema), authController.login);
 */

import { AppError } from '../errors/AppError.js';

/**
 * @param {import('joi').Schema} schema - Joi schema to validate against
 * @param {'body'|'query'|'params'} target - Which part of req to validate
 */
export const validate = (schema, target = 'body') => (req, _res, next) => {
  const { error, value } = schema.validate(req[target], {
    abortEarly: false,       // collect ALL validation errors, not just the first
    allowUnknown: false,     // reject unknown fields
    stripUnknown: true,      // strip unknown fields from value (safety)
  });

  if (error) {
    // Join all Joi error messages into one readable string
    const message = error.details.map((d) => d.message).join('; ');
    throw new AppError(message, 422);
  }

  // Replace req[target] with the sanitized+validated value
  req[target] = value;
  next();
};
