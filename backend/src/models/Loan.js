/**
 * Loan Model
 * Defines the schema for loan applications and management
 */

const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
  // Loan Applicant
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Loan Details
  loanType: {
    type: String,
    enum: ['personal', 'education', 'home', 'vehicle', 'business'],
    required: [true, 'Loan type is required']
  },
  amount: {
    type: Number,
    required: [true, 'Loan amount is required'],
    min: [1000, 'Minimum loan amount is ₹1,000'],
    max: [10000000, 'Maximum loan amount is ₹1,00,00,000']
  },
  interestRate: {
    type: Number,
    required: true,
    min: [1, 'Interest rate must be at least 1%'],
    max: [30, 'Interest rate cannot exceed 30%']
  },
  tenure: {
    type: Number, // in months
    required: [true, 'Loan tenure is required'],
    min: [3, 'Minimum tenure is 3 months'],
    max: [360, 'Maximum tenure is 360 months (30 years)']
  },

  // EMI Details
  emiAmount: {
    type: Number,
    required: true
  },
  totalPayable: {
    type: Number,
    required: true
  },
  totalInterest: {
    type: Number,
    required: true
  },

  // Payment Tracking
  paidEmis: {
    type: Number,
    default: 0
  },
  remainingEmis: {
    type: Number
  },
  amountPaid: {
    type: Number,
    default: 0
  },
  outstandingAmount: {
    type: Number
  },

  // Loan Status
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'active', 'closed', 'defaulted'],
    default: 'pending'
  },

  // Important Dates
  applicationDate: {
    type: Date,
    default: Date.now
  },
  approvalDate: {
    type: Date
  },
  disbursementDate: {
    type: Date
  },
  nextEmiDate: {
    type: Date
  },
  closureDate: {
    type: Date
  },

  // EMI Payment History
  emiPayments: [{
    emiNumber: Number,
    amount: Number,
    principal: Number,
    interest: Number,
    paidDate: Date,
    status: {
      type: String,
      enum: ['paid', 'pending', 'overdue'],
      default: 'pending'
    }
  }],

  // Additional Information
  purpose: {
    type: String,
    maxlength: [500, 'Purpose cannot exceed 500 characters']
  },
  remarks: {
    type: String
  },

  // Admin Actions
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  rejectionReason: {
    type: String
  }
}, {
  timestamps: true
});

// Calculate EMI before saving
loanSchema.pre('save', function(next) {
  if (this.isNew || this.isModified('amount') || this.isModified('interestRate') || this.isModified('tenure')) {
    // EMI Calculation Formula: EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)
    const P = this.amount; // Principal
    const r = (this.interestRate / 100) / 12; // Monthly interest rate
    const n = this.tenure; // Number of months

    if (r === 0) {
      this.emiAmount = P / n;
    } else {
      const emi = P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
      this.emiAmount = Math.round(emi * 100) / 100;
    }

    this.totalPayable = Math.round(this.emiAmount * n * 100) / 100;
    this.totalInterest = Math.round((this.totalPayable - P) * 100) / 100;
    this.remainingEmis = n;
    this.outstandingAmount = this.totalPayable;
  }
  next();
});

// Index for faster queries
loanSchema.index({ user: 1, status: 1 });
loanSchema.index({ status: 1 });

module.exports = mongoose.model('Loan', loanSchema);
