const { ValidationError, UniqueConstraintError, ForeignKeyConstraintError } = require('sequelize');
const logger = require('../utils/logger');

/**
 * Maps Sequelize-specific errors to user-friendly HTTP responses.
 * Must be registered as the LAST middleware in Express.
 *
 * @param {Error} err
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  logger.error(`[${req.method}] ${req.path} — ${err.message}`, err);

  // ── Sequelize Validation Error (model-level) ──────────────────────────────
  if (err instanceof ValidationError) {
    const messages = err.errors.map((e) => e.message);
    return res.status(422).json({
      status: 'error',
      code: 'VALIDATION_ERROR',
      message: 'One or more fields failed validation.',
      errors: messages,
    });
  }

  // ── Sequelize Unique Constraint Violation ─────────────────────────────────
  if (err instanceof UniqueConstraintError) {
    return res.status(409).json({
      status: 'error',
      code: 'CONFLICT',
      message: 'A record with the same unique field already exists.',
      errors: err.errors.map((e) => e.message),
    });
  }

  // ── Sequelize Foreign Key Violation ──────────────────────────────────────
  if (err instanceof ForeignKeyConstraintError) {
    return res.status(409).json({
      status: 'error',
      code: 'FOREIGN_KEY_ERROR',
      message: 'Related resource not found or constraint violation.',
    });
  }

  // ── Application-level known errors (thrown with a statusCode) ────────────
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      status: 'error',
      code: err.code || 'APP_ERROR',
      message: err.message,
    });
  }

  // ── Fallback: unexpected errors ───────────────────────────────────────────
  return res.status(500).json({
    status: 'error',
    code: 'INTERNAL_SERVER_ERROR',
    message:
      process.env.NODE_ENV === 'production'
        ? 'An unexpected error occurred. Please try again later.'
        : err.message,
  });
};

/**
 * Factory to create app-level operational errors with an HTTP status code.
 *
 * Usage: throw createError(404, 'NOT_FOUND', 'Client not found.');
 *
 * @param {number} statusCode
 * @param {string} code
 * @param {string} message
 */
const createError = (statusCode, code, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
};

module.exports = { errorHandler, createError };
