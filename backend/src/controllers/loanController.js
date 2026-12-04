/**
 * Loan Controller
 * Handles loan applications, EMI calculations, and loan management
 */

const mongoose = require('mongoose');
const User = require('../models/User');
const Loan = require('../models/Loan');
const Transaction = require('../models/Transaction');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/responseHelper');

// Interest rates by loan type
const INTEREST_RATES = {
  personal: 12,
  education: 8,
  home: 7.5,
  vehicle: 9,
  business: 14
};

/**
 * @desc    Apply for a loan
 * @route   POST /api/loans/apply
 * @access  Private
 */
const applyForLoan = async (req, res) => {
  try {
    const { loanType, amount, tenure, purpose } = req.body;
    const userId = req.user._id;

    // Check for existing pending/active loans
    const existingLoan = await Loan.findOne({
      user: userId,
      status: { $in: ['pending', 'active'] }
    });

    if (existingLoan) {
      return errorResponse(res, 400, 'You already have a pending or active loan');
    }

    // Get interest rate based on loan type
    const interestRate = INTEREST_RATES[loanType] || 12;

    // Calculate EMI, total interest, and total payable
    const P = parseFloat(amount);
    const r = (interestRate / 100) / 12; // Monthly interest rate
    const n = parseInt(tenure); // Number of months

    let emiAmount;
    if (r === 0) {
      emiAmount = P / n;
    } else {
      emiAmount = P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    }

    const totalPayable = emiAmount * n;
    const totalInterest = totalPayable - P;

    // Create loan application
    const loan = await Loan.create({
      user: userId,
      loanType,
      amount,
      interestRate,
      tenure,
      purpose,
      emiAmount: Math.round(emiAmount * 100) / 100,
      totalPayable: Math.round(totalPayable * 100) / 100,
      totalInterest: Math.round(totalInterest * 100) / 100,
      remainingEmis: n,
      outstandingAmount: Math.round(totalPayable * 100) / 100,
      status: 'pending'
    });

    return successResponse(res, 201, 'Loan application submitted successfully', { loan });
  } catch (error) {
    console.error('Loan application error:', error);
    return errorResponse(res, 500, 'Error submitting loan application');
  }
};

/**
 * @desc    Calculate EMI (preview before applying)
 * @route   POST /api/loans/calculate-emi
 * @access  Public
 */
const calculateEMI = async (req, res) => {
  try {
    const { loanType, amount, tenure } = req.body;

    const interestRate = INTEREST_RATES[loanType] || 12;
    const P = parseFloat(amount);
    const r = (interestRate / 100) / 12;
    const n = parseInt(tenure);

    let emi;
    if (r === 0) {
      emi = P / n;
    } else {
      emi = P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    }

    const totalPayable = emi * n;
    const totalInterest = totalPayable - P;

    return successResponse(res, 200, 'EMI calculated successfully', {
      loanAmount: P,
      interestRate,
      tenure: n,
      emiAmount: Math.round(emi * 100) / 100,
      totalPayable: Math.round(totalPayable * 100) / 100,
      totalInterest: Math.round(totalInterest * 100) / 100
    });
  } catch (error) {
    console.error('EMI calculation error:', error);
    return errorResponse(res, 500, 'Error calculating EMI');
  }
};

/**
 * @desc    Get user's loans
 * @route   GET /api/loans/my-loans
 * @access  Private
 */
const getMyLoans = async (req, res) => {
  try {
    const userId = req.user._id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status } = req.query;

    const query = { user: userId };
    if (status) query.status = status;

    const loans = await Loan.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Loan.countDocuments(query);

    return paginatedResponse(res, loans, page, limit, total, 'Loans fetched successfully');
  } catch (error) {
    console.error('Get loans error:', error);
    return errorResponse(res, 500, 'Error fetching loans');
  }
};

/**
 * @desc    Get loan details
 * @route   GET /api/loans/:id
 * @access  Private
 */
const getLoanDetails = async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id)
      .populate('user', 'firstName lastName email accountNumber')
      .populate('processedBy', 'firstName lastName');

    if (!loan) {
      return errorResponse(res, 404, 'Loan not found');
    }

    // Check authorization
    if (loan.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return errorResponse(res, 403, 'Not authorized to view this loan');
    }

    return successResponse(res, 200, 'Loan details fetched', { loan });
  } catch (error) {
    console.error('Get loan details error:', error);
    return errorResponse(res, 500, 'Error fetching loan details');
  }
};

/**
 * @desc    Pay EMI
 * @route   POST /api/loans/:id/pay-emi
 * @access  Private
 */
const payEMI = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const loan = await Loan.findById(req.params.id).session(session);
    
    if (!loan) {
      await session.abortTransaction();
      return errorResponse(res, 404, 'Loan not found');
    }

    if (loan.user.toString() !== req.user._id.toString()) {
      await session.abortTransaction();
      return errorResponse(res, 403, 'Not authorized');
    }

    if (loan.status !== 'active') {
      await session.abortTransaction();
      return errorResponse(res, 400, 'Loan is not active');
    }

    if (loan.remainingEmis <= 0) {
      await session.abortTransaction();
      return errorResponse(res, 400, 'All EMIs have been paid');
    }

    // Get user
    const user = await User.findById(req.user._id).session(session);
    
    if (user.balance < loan.emiAmount) {
      await session.abortTransaction();
      return errorResponse(res, 400, 'Insufficient balance to pay EMI');
    }

    // Calculate principal and interest components
    const monthlyRate = (loan.interestRate / 100) / 12;
    const interestComponent = loan.outstandingAmount * monthlyRate;
    const principalComponent = loan.emiAmount - interestComponent;

    // Update user balance
    user.balance -= loan.emiAmount;
    await user.save({ session });

    // Update loan
    loan.paidEmis += 1;
    loan.remainingEmis -= 1;
    loan.amountPaid += loan.emiAmount;
    loan.outstandingAmount -= loan.emiAmount;

    // Add EMI payment record
    loan.emiPayments.push({
      emiNumber: loan.paidEmis,
      amount: loan.emiAmount,
      principal: Math.round(principalComponent * 100) / 100,
      interest: Math.round(interestComponent * 100) / 100,
      paidDate: new Date(),
      status: 'paid'
    });

    // Update next EMI date
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    loan.nextEmiDate = nextMonth;

    // Check if loan is fully paid
    if (loan.remainingEmis <= 0) {
      loan.status = 'closed';
      loan.closureDate = new Date();
    }

    await loan.save({ session });

    // Create transaction record
    await Transaction.create([{
      sender: user._id,
      senderAccount: user.accountNumber,
      amount: loan.emiAmount,
      type: 'loan_payment',
      category: 'loan',
      description: `EMI Payment #${loan.paidEmis} for ${loan.loanType} loan`,
      status: 'completed',
      balanceAfterTransaction: user.balance
    }], { session });

    await session.commitTransaction();

    return successResponse(res, 200, 'EMI paid successfully', {
      loan,
      newBalance: user.balance
    });
  } catch (error) {
    await session.abortTransaction();
    console.error('Pay EMI error:', error);
    return errorResponse(res, 500, 'Error paying EMI');
  } finally {
    session.endSession();
  }
};

/**
 * @desc    Approve loan (Admin only)
 * @route   PUT /api/loans/:id/approve
 * @access  Private/Admin
 */
const approveLoan = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const loan = await Loan.findById(req.params.id).session(session);
    
    if (!loan) {
      await session.abortTransaction();
      return errorResponse(res, 404, 'Loan not found');
    }

    if (loan.status !== 'pending') {
      await session.abortTransaction();
      return errorResponse(res, 400, 'Loan is not in pending status');
    }

    // Get user
    const user = await User.findById(loan.user).session(session);

    // Disburse loan amount to user
    user.balance += loan.amount;
    await user.save({ session });

    // Update loan status
    loan.status = 'active';
    loan.approvalDate = new Date();
    loan.disbursementDate = new Date();
    loan.processedBy = req.user._id;
    
    // Set first EMI date (next month)
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    loan.nextEmiDate = nextMonth;

    await loan.save({ session });

    // Create disbursement transaction
    await Transaction.create([{
      sender: user._id,
      senderAccount: user.accountNumber,
      amount: loan.amount,
      type: 'loan_disbursement',
      category: 'loan',
      description: `${loan.loanType.charAt(0).toUpperCase() + loan.loanType.slice(1)} loan disbursement`,
      status: 'completed',
      balanceAfterTransaction: user.balance
    }], { session });

    await session.commitTransaction();

    return successResponse(res, 200, 'Loan approved and disbursed successfully', { loan });
  } catch (error) {
    await session.abortTransaction();
    console.error('Approve loan error:', error);
    return errorResponse(res, 500, 'Error approving loan');
  } finally {
    session.endSession();
  }
};

/**
 * @desc    Reject loan (Admin only)
 * @route   PUT /api/loans/:id/reject
 * @access  Private/Admin
 */
const rejectLoan = async (req, res) => {
  try {
    const { reason } = req.body;
    
    const loan = await Loan.findById(req.params.id);
    
    if (!loan) {
      return errorResponse(res, 404, 'Loan not found');
    }

    if (loan.status !== 'pending') {
      return errorResponse(res, 400, 'Loan is not in pending status');
    }

    loan.status = 'rejected';
    loan.rejectionReason = reason || 'Application rejected by admin';
    loan.processedBy = req.user._id;

    await loan.save();

    return successResponse(res, 200, 'Loan rejected', { loan });
  } catch (error) {
    console.error('Reject loan error:', error);
    return errorResponse(res, 500, 'Error rejecting loan');
  }
};

/**
 * @desc    Get all loans (Admin only)
 * @route   GET /api/loans/all
 * @access  Private/Admin
 */
const getAllLoans = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status, loanType } = req.query;

    const query = {};
    if (status) query.status = status;
    if (loanType) query.loanType = loanType;

    const loans = await Loan.find(query)
      .populate('user', 'firstName lastName email accountNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Loan.countDocuments(query);

    return paginatedResponse(res, loans, page, limit, total, 'All loans fetched');
  } catch (error) {
    console.error('Get all loans error:', error);
    return errorResponse(res, 500, 'Error fetching loans');
  }
};

module.exports = {
  applyForLoan,
  calculateEMI,
  getMyLoans,
  getLoanDetails,
  payEMI,
  approveLoan,
  rejectLoan,
  getAllLoans
};
