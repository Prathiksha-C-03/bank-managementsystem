/**
 * Transaction Model
 * Defines the schema for all banking transactions
 * 
 * Enhanced for College Project with:
 * - Complete audit trail (sender & receiver balances)
 * - Multi-currency support
 * - Transaction fees
 * - Device/IP tracking for security
 * - Scheduled transactions
 * - Retry mechanism for failed transactions
 */

const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  // ═══════════════════════════════════════════════════════════
  // TRANSACTION PARTIES
  // ═══════════════════════════════════════════════════════════
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  senderName: {
    type: String,
    required: true
  },
  senderEmail: {
    type: String
  },
  senderAccount: {
    type: String,
    required: true
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: function() {
      return this.type === 'transfer';
    }
  },
  receiverName: {
    type: String,
    required: function() {
      return this.type === 'transfer';
    }
  },
  receiverEmail: {
    type: String
  },
  receiverAccount: {
    type: String,
    required: function() {
      return this.type === 'transfer';
    }
  },

  // ═══════════════════════════════════════════════════════════
  // TRANSACTION DETAILS
  // ═══════════════════════════════════════════════════════════
  amount: {
    type: Number,
    required: [true, 'Transaction amount is required'],
    min: [0.01, 'Amount must be greater than 0']
  },
  currency: {
    type: String,
    enum: ['INR', 'USD', 'EUR', 'GBP'],
    default: 'INR'
  },
  type: {
    type: String,
    enum: ['deposit', 'withdrawal', 'transfer', 'loan_disbursement', 'loan_payment', 'fee', 'interest'],
    required: true
  },
  category: {
    type: String,
    enum: ['salary', 'food', 'transport', 'utilities', 'entertainment', 'shopping', 'healthcare', 'education', 'rent', 'other', 'transfer', 'loan'],
    default: 'other'
  },
  description: {
    type: String,
    maxlength: [200, 'Description cannot exceed 200 characters'],
    default: ''
  },

  // ═══════════════════════════════════════════════════════════
  // FEES & CHARGES
  // ═══════════════════════════════════════════════════════════
  fee: {
    type: Number,
    default: 0,
    min: 0
  },
  feeType: {
    type: String,
    enum: ['none', 'flat', 'percentage'],
    default: 'none'
  },
  totalAmount: {
    type: Number  // amount + fee
  },

  // ═══════════════════════════════════════════════════════════
  // TRANSACTION STATUS
  // ═══════════════════════════════════════════════════════════
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'cancelled', 'reversed', 'flagged'],
    default: 'completed'
  },
  failureReason: {
    type: String
  },
  retryCount: {
    type: Number,
    default: 0
  },

  // ═══════════════════════════════════════════════════════════
  // BALANCE TRACKING (AUDIT TRAIL)
  // ═══════════════════════════════════════════════════════════
  senderBalanceBefore: {
    type: Number
  },
  senderBalanceAfter: {
    type: Number
  },
  receiverBalanceBefore: {
    type: Number
  },
  receiverBalanceAfter: {
    type: Number
  },
  // Legacy field (kept for backward compatibility)
  balanceAfterTransaction: {
    type: Number
  },

  // ═══════════════════════════════════════════════════════════
  // REFERENCE & TRACKING
  // ═══════════════════════════════════════════════════════════
  referenceNumber: {
    type: String,
    unique: true
  },
  externalReference: {
    type: String  // For linking with external payment systems
  },

  // ═══════════════════════════════════════════════════════════
  // SECURITY & DEVICE INFO
  // ═══════════════════════════════════════════════════════════
  ipAddress: {
    type: String
  },
  userAgent: {
    type: String
  },
  deviceType: {
    type: String,
    enum: ['web', 'mobile', 'api', 'unknown'],
    default: 'web'
  },
  location: {
    city: String,
    country: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },

  // ═══════════════════════════════════════════════════════════
  // FRAUD DETECTION
  // ═══════════════════════════════════════════════════════════
  isFlagged: {
    type: Boolean,
    default: false
  },
  flagReason: {
    type: String
  },
  riskScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: {
    type: Date
  },

  // ═══════════════════════════════════════════════════════════
  // SCHEDULING (For future-dated transactions)
  // ═══════════════════════════════════════════════════════════
  scheduledFor: {
    type: Date
  },
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringFrequency: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'yearly']
  },

  // ═══════════════════════════════════════════════════════════
  // METADATA
  // ═══════════════════════════════════════════════════════════
  metadata: {
    type: mongoose.Schema.Types.Mixed  // Flexible field for additional data
  },
  tags: [{
    type: String
  }],
  notes: {
    type: String,
    maxlength: 500
  }
}, {
  timestamps: true
});

// Generate reference number before saving
transactionSchema.pre('save', function(next) {
  if (!this.referenceNumber) {
    const prefix = 'TXN';
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.referenceNumber = `${prefix}${timestamp}${random}`;
  }
  next();
});

// Index for faster queries
transactionSchema.index({ sender: 1, createdAt: -1 });
transactionSchema.index({ receiver: 1, createdAt: -1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ isFlagged: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
