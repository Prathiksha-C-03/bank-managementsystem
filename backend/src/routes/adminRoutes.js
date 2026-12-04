/**
 * Admin Routes
 * Administrative endpoints for user and system management
 */

const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserDetails,
  toggleBlockUser,
  getAllTransactions,
  getFraudAlerts,
  resolveFraudAlert,
  getDashboardStats
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { paginationValidation, objectIdValidation } = require('../middleware/validation');

// All routes require admin access
router.use(protect);
router.use(authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// User management
router.get('/users', paginationValidation, getAllUsers);
router.get('/users/:id', objectIdValidation('id'), getUserDetails);
router.put('/users/:id/block', objectIdValidation('id'), toggleBlockUser);

// Transaction management
router.get('/transactions', paginationValidation, getAllTransactions);

// Fraud management
router.get('/fraud-alerts', paginationValidation, getFraudAlerts);
router.put('/fraud-alerts/:id/resolve', objectIdValidation('id'), resolveFraudAlert);

module.exports = router;
