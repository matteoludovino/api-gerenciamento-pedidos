const { body, param, validationResult } = require('express-validator');

/**
 * Runs express-validator checks and returns a 400 response if any fail.
 * Must be the last entry in a route's validation chain.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      code: 'BAD_REQUEST',
      message: 'Request validation failed.',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  return next();
};

// ── Client validators ─────────────────────────────────────────────────────────
const clientCreate = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required.')
    .isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters.'),

  body('email')
    .trim()
    .notEmpty().withMessage('E-mail is required.')
    .isEmail().withMessage('Must be a valid e-mail address.')
    .normalizeEmail(),

  body('phone')
    .optional({ nullable: true })
    .trim()
    .matches(/^[+\d][\d\s\-()+]{6,19}$/).withMessage('Invalid phone format.'),

  validate,
];

const clientUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters.'),

  body('email')
    .optional()
    .trim()
    .isEmail().withMessage('Must be a valid e-mail address.')
    .normalizeEmail(),

  body('phone')
    .optional({ nullable: true })
    .trim()
    .matches(/^[+\d][\d\s\-()+]{6,19}$/).withMessage('Invalid phone format.'),

  validate,
];

// ── Product validators ────────────────────────────────────────────────────────
const productCreate = [
  body('name')
    .trim()
    .notEmpty().withMessage('Product name is required.')
    .isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters.'),

  body('description')
    .optional({ nullable: true })
    .trim(),

  body('price')
    .notEmpty().withMessage('Price is required.')
    .isFloat({ min: 0.01 }).withMessage('Price must be a positive number.'),

  body('stock')
    .optional()
    .isInt({ min: 0 }).withMessage('Stock must be a non-negative integer.'),

  validate,
];

const productUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters.'),

  body('description')
    .optional({ nullable: true })
    .trim(),

  body('price')
    .optional()
    .isFloat({ min: 0.01 }).withMessage('Price must be a positive number.'),

  body('stock')
    .optional()
    .isInt({ min: 0 }).withMessage('Stock must be a non-negative integer.'),

  validate,
];

// ── Order validators ──────────────────────────────────────────────────────────
const orderCreate = [
  body('clientId')
    .notEmpty().withMessage('clientId is required.')
    .isInt({ min: 1 }).withMessage('clientId must be a positive integer.'),

  body('items')
    .isArray({ min: 1 }).withMessage('items must be a non-empty array.'),

  body('items.*.productId')
    .isInt({ min: 1 }).withMessage('Each item must have a valid productId.'),

  body('items.*.quantity')
    .isInt({ min: 1 }).withMessage('Each item quantity must be at least 1.'),

  validate,
];

const orderStatusUpdate = [
  param('id')
    .isInt({ min: 1 }).withMessage('Order id must be a positive integer.'),

  body('status')
    .notEmpty().withMessage('status is required.')
    .isIn(['PENDING', 'PREPARING', 'READY', 'DELIVERED'])
    .withMessage('status must be one of: PENDING, PREPARING, READY, DELIVERED.'),

  validate,
];

module.exports = {
  clientCreate,
  clientUpdate,
  productCreate,
  productUpdate,
  orderCreate,
  orderStatusUpdate,
};
