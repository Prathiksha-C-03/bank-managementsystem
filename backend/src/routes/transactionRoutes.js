/**
 * Transaction Routes
 * Fund transfer and transaction history endpoints
 */

const express = require('express');
const router = express.Router();
const {
  transferFunds,
  depositFunds,
  getTransactionHistory,
  getTransaction,
  getExpenseSummary
} = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');
const { transferValidation, paginationValidation } = require('../middleware/validation');

// All routes are protected
router.use(protect);

// Transaction routes
router.post('/transfer', transferValidation, transferFunds);
router.post('/deposit', depositFunds);
router.get('/history', paginationValidation, getTransactionHistory);
router.get('/expense-summary', getExpenseSummary);
router.get('/:id', getTransaction);

module.exports = router;
