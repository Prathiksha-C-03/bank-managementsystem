/**
 * Loan Routes
 * Loan application and management endpoints
 */

const express = require('express');
const router = express.Router();
const {
  applyForLoan,
  calculateEMI,
  getMyLoans,
  getLoanDetails,
  payEMI,
  approveLoan,
  rejectLoan,
  getAllLoans
} = require('../controllers/loanController');
const { protect, authorize } = require('../middleware/auth');
const { loanValidation, paginationValidation } = require('../middleware/validation');

// Public route - EMI Calculator
router.post('/calculate-emi', calculateEMI);

// Protected routes
router.use(protect);

// User routes
router.post('/apply', loanValidation, applyForLoan);
router.get('/my-loans', paginationValidation, getMyLoans);
router.get('/:id', getLoanDetails);
router.post('/:id/pay-emi', payEMI);

// Admin routes
router.get('/all', authorize('admin'), paginationValidation, getAllLoans);
router.put('/:id/approve', authorize('admin'), approveLoan);
router.put('/:id/reject', authorize('admin'), rejectLoan);

module.exports = router;
