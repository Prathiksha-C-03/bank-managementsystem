/**
 * Validation Middleware
 * Input validation using express-validator
 */

const { body, query, param, validationResult } = require('express-validator');
const { errorResponse } = require('../utils/responseHelper');

/**
 * Validation result handler
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(err => ({
      field: err.path,
      message: err.msg
    }));
    return errorResponse(res, 400, 'Validation failed', errorMessages);
  }
  next();
};

/**
 * User Registration Validation
 */
const registerValidation = [
  body('firstName')
    .trim()
    .notEmpty().withMessage('First name is required')
    .isLength({ min: 2, max: 50 }).withMessage('First name must be between 2 and 50 characters'),
  body('lastName')
    .trim()
    .notEmpty().withMessage('Last name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Last name must be between 2 and 50 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email'),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    .matches(/\d/).withMessage('Password must contain at least one number'),
  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[0-9]{10}$/).withMessage('Please provide a valid 10-digit phone number'),
  body('accountType')
    .optional()
    .isIn(['savings', 'checking', 'business']).withMessage('Invalid account type'),
  validate
];

/**
 * User Login Validation
 */
const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email'),
  body('password')
    .notEmpty().withMessage('Password is required'),
  validate
];

/**
 * Transfer Validation
 */
const transferValidation = [
  body('receiverAccount')
    .trim()
    .notEmpty().withMessage('Receiver account number is required'),
  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('description')
    .optional()
    .isLength({ max: 200 }).withMessage('Description cannot exceed 200 characters'),
  body('category')
    .optional()
    .isIn(['salary', 'food', 'transport', 'utilities', 'entertainment', 'shopping', 'healthcare', 'education', 'rent', 'other', 'transfer'])
    .withMessage('Invalid category'),
  validate
];

/**
 * Loan Application Validation
 */
const loanValidation = [
  body('loanType')
    .notEmpty().withMessage('Loan type is required')
    .isIn(['personal', 'education', 'home', 'vehicle', 'business']).withMessage('Invalid loan type'),
  body('amount')
    .notEmpty().withMessage('Loan amount is required')
    .isFloat({ min: 1000, max: 10000000 }).withMessage('Loan amount must be between ₹1,000 and ₹1,00,00,000'),
  body('tenure')
    .notEmpty().withMessage('Loan tenure is required')
    .isInt({ min: 3, max: 360 }).withMessage('Tenure must be between 3 and 360 months'),
  body('purpose')
    .optional()
    .isLength({ max: 500 }).withMessage('Purpose cannot exceed 500 characters'),
  validate
];

/**
 * Pagination Validation
 */
const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  validate
];

/**
 * MongoDB ObjectId Validation
 */
const objectIdValidation = (paramName) => [
  param(paramName)
    .isMongoId().withMessage('Invalid ID format'),
  validate
];

module.exports = {
  validate,
  registerValidation,
  loginValidation,
  transferValidation,
  loanValidation,
  paginationValidation,
  objectIdValidation
};
