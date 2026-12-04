/**
 * Fraud Detection Utilities
 * Implements fraud detection algorithms
 */

const Transaction = require('../models/Transaction');
const FraudAlert = require('../models/FraudAlert');

/**
 * Check for high-value transfer
 * @param {Number} amount - Transaction amount
 * @param {String} userId - User ID
 * @param {String} transactionId - Transaction ID
 */
const checkHighValueTransfer = async (amount, userId, transactionId) => {
  const threshold = parseInt(process.env.HIGH_VALUE_THRESHOLD) || 50000;
  
  if (amount >= threshold) {
    await FraudAlert.create({
      user: userId,
      transaction: transactionId,
      alertType: 'high_value_transfer',
      severity: amount >= threshold * 2 ? 'high' : 'medium',
      description: `High-value transfer detected: ₹${amount.toLocaleString()}. Threshold: ₹${threshold.toLocaleString()}`,
      detectionDetails: {
        amount,
        threshold
      }
    });
    return true;
  }
  return false;
};

/**
 * Check for rapid transactions (velocity check)
 * @param {String} userId - User ID
 * @param {String} transactionId - Transaction ID
 */
const checkRapidTransactions = async (userId, transactionId) => {
  const maxCount = parseInt(process.env.RAPID_TRANSACTION_COUNT) || 5;
  const timeWindow = parseInt(process.env.RAPID_TRANSACTION_WINDOW) || 60000; // 1 minute

  const windowStart = new Date(Date.now() - timeWindow);
  
  const recentTransactions = await Transaction.countDocuments({
    sender: userId,
    createdAt: { $gte: windowStart }
  });

  if (recentTransactions >= maxCount) {
    await FraudAlert.create({
      user: userId,
      transaction: transactionId,
      alertType: 'rapid_transactions',
      severity: 'high',
      description: `Rapid transactions detected: ${recentTransactions} transactions in ${timeWindow / 1000} seconds`,
      detectionDetails: {
        transactionCount: recentTransactions,
        timeWindow,
        threshold: maxCount
      }
    });
    return true;
  }
  return false;
};

/**
 * Check for suspicious pattern (unusual spending)
 * @param {String} userId - User ID
 * @param {Number} amount - Transaction amount
 * @param {String} transactionId - Transaction ID
 */
const checkSuspiciousPattern = async (userId, amount, transactionId) => {
  // Get user's average transaction amount in last 30 days
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  
  const avgResult = await Transaction.aggregate([
    {
      $match: {
        sender: userId,
        createdAt: { $gte: thirtyDaysAgo }
      }
    },
    {
      $group: {
        _id: null,
        avgAmount: { $avg: '$amount' },
        maxAmount: { $max: '$amount' }
      }
    }
  ]);

  if (avgResult.length > 0) {
    const { avgAmount, maxAmount } = avgResult[0];
    
    // Flag if transaction is 5x the average or 2x the max
    if (amount > avgAmount * 5 || amount > maxAmount * 2) {
      await FraudAlert.create({
        user: userId,
        transaction: transactionId,
        alertType: 'suspicious_pattern',
        severity: 'medium',
        description: `Unusual transaction amount: ₹${amount.toLocaleString()}. Average: ₹${Math.round(avgAmount).toLocaleString()}, Max: ₹${maxAmount.toLocaleString()}`,
        detectionDetails: {
          amount,
          averageAmount: avgAmount,
          maxPreviousAmount: maxAmount
        }
      });
      return true;
    }
  }
  return false;
};

/**
 * Run all fraud checks on a transaction
 * @param {Object} transaction - Transaction object
 * @param {String} userId - User ID
 */
const runFraudChecks = async (transaction, userId) => {
  const flags = [];

  try {
    const highValue = await checkHighValueTransfer(transaction.amount, userId, transaction._id);
    if (highValue) flags.push('high_value_transfer');

    const rapid = await checkRapidTransactions(userId, transaction._id);
    if (rapid) flags.push('rapid_transactions');

    const suspicious = await checkSuspiciousPattern(userId, transaction.amount, transaction._id);
    if (suspicious) flags.push('suspicious_pattern');

    // Update transaction if flagged
    if (flags.length > 0) {
      transaction.isFlagged = true;
      transaction.flagReason = flags.join(', ');
      await transaction.save();
    }

    return { flagged: flags.length > 0, flags };
  } catch (error) {
    console.error('Error running fraud checks:', error);
    return { flagged: false, flags: [], error: error.message };
  }
};

module.exports = {
  checkHighValueTransfer,
  checkRapidTransactions,
  checkSuspiciousPattern,
  runFraudChecks
};
