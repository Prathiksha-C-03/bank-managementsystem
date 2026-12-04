/**
 * Admin Controller
 * Handles administrative functions like user management and reports
 */

const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Loan = require('../models/Loan');
const FraudAlert = require('../models/FraudAlert');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHelper');

/**
 * @desc    Get all users
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
const getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { role, isBlocked, search } = req.query;

    // Build query
    const query = {};
    if (role) query.role = role;
    if (isBlocked !== undefined) query.isBlocked = isBlocked === 'true';
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { accountNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);

    return paginatedResponse(res, users, page, limit, total, 'Users fetched successfully');
  } catch (error) {
    console.error('Get all users error:', error);
    return errorResponse(res, 500, 'Error fetching users');
  }
};

/**
 * @desc    Get single user details
 * @route   GET /api/admin/users/:id
 * @access  Private/Admin
 */
const getUserDetails = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }

    // Get user's transaction summary
    const transactionSummary = await Transaction.aggregate([
      {
        $match: {
          $or: [
            { sender: user._id },
            { receiver: user._id }
          ]
        }
      },
      {
        $group: {
          _id: null,
          totalTransactions: { $sum: 1 },
          totalSent: {
            $sum: {
              $cond: [{ $eq: ['$sender', user._id] }, '$amount', 0]
            }
          },
          totalReceived: {
            $sum: {
              $cond: [{ $eq: ['$receiver', user._id] }, '$amount', 0]
            }
          }
        }
      }
    ]);

    // Get user's loan summary
    const loanSummary = await Loan.aggregate([
      { $match: { user: user._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    return successResponse(res, 200, 'User details fetched', {
      user,
      transactionSummary: transactionSummary[0] || { totalTransactions: 0, totalSent: 0, totalReceived: 0 },
      loanSummary
    });
  } catch (error) {
    console.error('Get user details error:', error);
    return errorResponse(res, 500, 'Error fetching user details');
  }
};

/**
 * @desc    Block/Unblock user
 * @route   PUT /api/admin/users/:id/block
 * @access  Private/Admin
 */
const toggleBlockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }

    // Prevent blocking admin users
    if (user.role === 'admin') {
      return errorResponse(res, 400, 'Cannot block admin users');
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    const action = user.isBlocked ? 'blocked' : 'unblocked';
    return successResponse(res, 200, `User ${action} successfully`, { user });
  } catch (error) {
    console.error('Toggle block user error:', error);
    return errorResponse(res, 500, 'Error updating user status');
  }
};

/**
 * @desc    Get all transactions
 * @route   GET /api/admin/transactions
 * @access  Private/Admin
 */
const getAllTransactions = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const { type, status, isFlagged, startDate, endDate } = req.query;

    // Build query
    const query = {};
    if (type) query.type = type;
    if (status) query.status = status;
    if (isFlagged !== undefined) query.isFlagged = isFlagged === 'true';
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(query)
      .populate('sender', 'firstName lastName accountNumber')
      .populate('receiver', 'firstName lastName accountNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Transaction.countDocuments(query);

    return paginatedResponse(res, transactions, page, limit, total, 'Transactions fetched');
  } catch (error) {
    console.error('Get all transactions error:', error);
    return errorResponse(res, 500, 'Error fetching transactions');
  }
};

/**
 * @desc    Get fraud alerts
 * @route   GET /api/admin/fraud-alerts
 * @access  Private/Admin
 */
const getFraudAlerts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const { status, severity, alertType } = req.query;

    // Build query
    const query = {};
    if (status) query.status = status;
    if (severity) query.severity = severity;
    if (alertType) query.alertType = alertType;

    const alerts = await FraudAlert.find(query)
      .populate('user', 'firstName lastName email accountNumber')
      .populate('transaction', 'amount type referenceNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await FraudAlert.countDocuments(query);

    return paginatedResponse(res, alerts, page, limit, total, 'Fraud alerts fetched');
  } catch (error) {
    console.error('Get fraud alerts error:', error);
    return errorResponse(res, 500, 'Error fetching fraud alerts');
  }
};

/**
 * @desc    Resolve fraud alert
 * @route   PUT /api/admin/fraud-alerts/:id/resolve
 * @access  Private/Admin
 */
const resolveFraudAlert = async (req, res) => {
  try {
    const { status, resolution, action } = req.body;
    
    const alert = await FraudAlert.findById(req.params.id);
    
    if (!alert) {
      return errorResponse(res, 404, 'Fraud alert not found');
    }

    alert.status = status;
    alert.resolution = resolution;
    alert.resolvedBy = req.user._id;
    alert.resolvedAt = new Date();

    if (action) {
      alert.actionsTaken.push({
        action,
        timestamp: new Date(),
        performedBy: req.user._id
      });

      // Take action if required
      if (action === 'account_blocked') {
        await User.findByIdAndUpdate(alert.user, { isBlocked: true });
      }
    }

    await alert.save();

    return successResponse(res, 200, 'Fraud alert resolved', { alert });
  } catch (error) {
    console.error('Resolve fraud alert error:', error);
    return errorResponse(res, 500, 'Error resolving fraud alert');
  }
};

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/admin/dashboard
 * @access  Private/Admin
 */
const getDashboardStats = async (req, res) => {
  try {
    // User statistics
    const totalUsers = await User.countDocuments({ role: 'user' });
    const activeUsers = await User.countDocuments({ role: 'user', isBlocked: false });
    const blockedUsers = await User.countDocuments({ role: 'user', isBlocked: true });

    // Transaction statistics
    const totalTransactions = await Transaction.countDocuments();
    const flaggedTransactions = await Transaction.countDocuments({ isFlagged: true });
    
    // Calculate total transaction volume
    const transactionVolume = await Transaction.aggregate([
      { $match: { type: 'transfer' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Loan statistics
    const pendingLoans = await Loan.countDocuments({ status: 'pending' });
    const activeLoans = await Loan.countDocuments({ status: 'active' });
    const totalLoanAmount = await Loan.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Fraud alerts
    const newAlerts = await FraudAlert.countDocuments({ status: 'new' });
    const criticalAlerts = await FraudAlert.countDocuments({ status: 'new', severity: 'critical' });

    // Recent activity (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentTransactions = await Transaction.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    const recentUsers = await User.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    // Daily transaction trend (last 7 days)
    const dailyTrend = await Transaction.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          volume: { $sum: '$amount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    return successResponse(res, 200, 'Dashboard statistics fetched', {
      users: {
        total: totalUsers,
        active: activeUsers,
        blocked: blockedUsers,
        newThisWeek: recentUsers
      },
      transactions: {
        total: totalTransactions,
        flagged: flaggedTransactions,
        volume: transactionVolume[0]?.total || 0,
        thisWeek: recentTransactions,
        dailyTrend
      },
      loans: {
        pending: pendingLoans,
        active: activeLoans,
        totalAmount: totalLoanAmount[0]?.total || 0
      },
      fraudAlerts: {
        new: newAlerts,
        critical: criticalAlerts
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    return errorResponse(res, 500, 'Error fetching dashboard statistics');
  }
};

module.exports = {
  getAllUsers,
  getUserDetails,
  toggleBlockUser,
  getAllTransactions,
  getFraudAlerts,
  resolveFraudAlert,
  getDashboardStats
};
