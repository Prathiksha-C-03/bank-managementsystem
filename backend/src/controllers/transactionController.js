/**
 * Transaction Controller
 * Handles fund transfers, deposits, and transaction history
 */

const mongoose = require('mongoose');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHelper');
const { runFraudChecks } = require('../utils/fraudDetection');

/**
 * @desc    Transfer funds between accounts
 * @route   POST /api/transactions/transfer
 * @access  Private
 */
const transferFunds = async (req, res) => {
  // Start a MongoDB session for transaction safety
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { receiverAccount, amount, description, category } = req.body;
    const senderId = req.user._id;

    // Get sender
    const sender = await User.findById(senderId).session(session);
    if (!sender) {
      await session.abortTransaction();
      return errorResponse(res, 404, 'Sender account not found');
    }

    // Check if sender has sufficient balance
    if (sender.balance < amount) {
      await session.abortTransaction();
      return errorResponse(res, 400, 'Insufficient balance');
    }

    // Prevent self-transfer
    if (sender.accountNumber === receiverAccount) {
      await session.abortTransaction();
      return errorResponse(res, 400, 'Cannot transfer to your own account');
    }

    // Get receiver
    const receiver = await User.findOne({ accountNumber: receiverAccount }).session(session);
    if (!receiver) {
      await session.abortTransaction();
      return errorResponse(res, 404, 'Receiver account not found');
    }

    // Check if receiver is blocked
    if (receiver.isBlocked) {
      await session.abortTransaction();
      return errorResponse(res, 400, 'Receiver account is blocked');
    }

    // Store balances before transaction (for audit trail)
    const senderBalanceBefore = sender.balance;
    const receiverBalanceBefore = receiver.balance;

    // Perform atomic balance updates
    sender.balance -= amount;
    receiver.balance += amount;

    await sender.save({ session });
    await receiver.save({ session });

    // Create transaction record with enhanced audit trail
    const transaction = await Transaction.create([{
      // Sender info with name
      sender: senderId,
      senderName: `${sender.firstName} ${sender.lastName}`,
      senderEmail: sender.email,
      senderAccount: sender.accountNumber,
      // Receiver info with name
      receiver: receiver._id,
      receiverName: `${receiver.firstName} ${receiver.lastName}`,
      receiverEmail: receiver.email,
      receiverAccount: receiver.accountNumber,
      // Transaction details
      amount,
      currency: 'INR',
      type: 'transfer',
      category: category || 'transfer',
      description: description || `Transfer to ${receiver.firstName} ${receiver.lastName}`,
      status: 'completed',
      // Enhanced audit trail
      senderBalanceBefore,
      senderBalanceAfter: sender.balance,
      receiverBalanceBefore,
      receiverBalanceAfter: receiver.balance,
      balanceAfterTransaction: sender.balance, // Legacy field
      // Security info
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.get('User-Agent'),
      deviceType: req.get('User-Agent')?.includes('Mobile') ? 'mobile' : 'web'
    }], { session });

    // Commit the transaction
    await session.commitTransaction();

    // Run fraud detection (after commit to not block the transaction)
    await runFraudChecks(transaction[0], senderId);

    return successResponse(res, 200, 'Transfer successful', {
      transaction: transaction[0],
      newBalance: sender.balance
    });
  } catch (error) {
    await session.abortTransaction();
    console.error('Transfer error:', error);
    return errorResponse(res, 500, 'Error processing transfer');
  } finally {
    session.endSession();
  }
};

/**
 * @desc    Deposit funds (for demo/testing)
 * @route   POST /api/transactions/deposit
 * @access  Private
 */
const depositFunds = async (req, res) => {
  try {
    const { amount, description } = req.body;
    const userId = req.user._id;

    if (amount <= 0) {
      return errorResponse(res, 400, 'Amount must be greater than 0');
    }

    const user = await User.findById(userId);
    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }

    // Store balance before deposit
    const balanceBefore = user.balance;

    // Update balance
    user.balance += amount;
    await user.save();

    // Create transaction record with enhanced audit trail
    const transaction = await Transaction.create({
      // Sender info with name (for deposits, sender is the depositor)
      sender: userId,
      senderName: `${user.firstName} ${user.lastName}`,
      senderEmail: user.email,
      senderAccount: user.accountNumber,
      // Transaction details
      amount,
      currency: 'INR',
      type: 'deposit',
      category: 'other',
      description: description || 'Cash deposit',
      status: 'completed',
      // Enhanced audit trail
      senderBalanceBefore: balanceBefore,
      senderBalanceAfter: user.balance,
      balanceAfterTransaction: user.balance,
      // Security info
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.get('User-Agent'),
      deviceType: req.get('User-Agent')?.includes('Mobile') ? 'mobile' : 'web'
    });

    return successResponse(res, 200, 'Deposit successful', {
      transaction,
      newBalance: user.balance
    });
  } catch (error) {
    console.error('Deposit error:', error);
    return errorResponse(res, 500, 'Error processing deposit');
  }
};

/**
 * @desc    Get user's transaction history
 * @route   GET /api/transactions/history
 * @access  Private
 */
const getTransactionHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Filter options
    const { type, startDate, endDate, category } = req.query;
    
    // Build query
    const query = {
      $or: [{ sender: userId }, { receiver: userId }]
    };

    if (type) query.type = type;
    if (category) query.category = category;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Get transactions
    const transactions = await Transaction.find(query)
      .populate('sender', 'firstName lastName accountNumber')
      .populate('receiver', 'firstName lastName accountNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Get total count
    const total = await Transaction.countDocuments(query);

    // Add transaction direction (credit/debit) for each transaction
    const enrichedTransactions = transactions.map(txn => {
      const txnObj = txn.toObject();
      txnObj.direction = txn.sender._id.toString() === userId.toString() ? 'debit' : 'credit';
      return txnObj;
    });

    return paginatedResponse(res, enrichedTransactions, page, limit, total, 'Transaction history fetched');
  } catch (error) {
    console.error('Get transaction history error:', error);
    return errorResponse(res, 500, 'Error fetching transaction history');
  }
};

/**
 * @desc    Get single transaction details
 * @route   GET /api/transactions/:id
 * @access  Private
 */
const getTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('sender', 'firstName lastName accountNumber email')
      .populate('receiver', 'firstName lastName accountNumber email');

    if (!transaction) {
      return errorResponse(res, 404, 'Transaction not found');
    }

    // Check if user is authorized to view this transaction
    const userId = req.user._id.toString();
    if (
      transaction.sender._id.toString() !== userId &&
      transaction.receiver?._id?.toString() !== userId &&
      req.user.role !== 'admin'
    ) {
      return errorResponse(res, 403, 'Not authorized to view this transaction');
    }

    return successResponse(res, 200, 'Transaction fetched successfully', { transaction });
  } catch (error) {
    console.error('Get transaction error:', error);
    return errorResponse(res, 500, 'Error fetching transaction');
  }
};

/**
 * @desc    Get expense summary by category
 * @route   GET /api/transactions/expense-summary
 * @access  Private
 */
const getExpenseSummary = async (req, res) => {
  try {
    const userId = req.user._id;
    const { month, year } = req.query;

    // Default to current month/year
    const targetMonth = parseInt(month) || new Date().getMonth() + 1;
    const targetYear = parseInt(year) || new Date().getFullYear();

    // Calculate date range
    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59);

    // Aggregate expenses by category
    const expenseSummary = await Transaction.aggregate([
      {
        $match: {
          sender: new mongoose.Types.ObjectId(userId),
          type: { $in: ['transfer', 'withdrawal'] },
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { total: -1 }
      }
    ]);

    // Calculate total expenses
    const totalExpenses = expenseSummary.reduce((sum, cat) => sum + cat.total, 0);

    // Get monthly trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTrend = await Transaction.aggregate([
      {
        $match: {
          sender: new mongoose.Types.ObjectId(userId),
          type: { $in: ['transfer', 'withdrawal'] },
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    return successResponse(res, 200, 'Expense summary fetched', {
      expenseSummary,
      totalExpenses,
      monthlyTrend,
      period: { month: targetMonth, year: targetYear }
    });
  } catch (error) {
    console.error('Get expense summary error:', error);
    return errorResponse(res, 500, 'Error fetching expense summary');
  }
};

module.exports = {
  transferFunds,
  depositFunds,
  getTransactionHistory,
  getTransaction,
  getExpenseSummary
};
