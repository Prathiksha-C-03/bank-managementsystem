/**
 * Fraud Alert Model
 * Defines the schema for fraud detection and alerts
 */

const mongoose = require('mongoose');

const fraudAlertSchema = new mongoose.Schema({
  // User involved
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Related transaction (if applicable)
  transaction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transaction'
  },

  // Alert Details
  alertType: {
    type: String,
    enum: [
      'high_value_transfer',      // Single transfer exceeding threshold
      'rapid_transactions',        // Multiple transactions in short time
      'unusual_location',          // Transaction from unusual location
      'multiple_failed_logins',    // Multiple failed login attempts
      'suspicious_pattern',        // Unusual spending pattern
      'account_takeover_attempt',  // Potential account takeover
      'large_withdrawal',          // Large cash withdrawal
      'dormant_account_activity',  // Activity on dormant account
      'velocity_check_failed'      // Too many transactions too fast
    ],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true
  },
  description: {
    type: String,
    required: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },

  // Alert Status
  status: {
    type: String,
    enum: ['new', 'investigating', 'resolved', 'false_positive', 'confirmed_fraud'],
    default: 'new'
  },

  // Detection Details
  detectionDetails: {
    amount: Number,
    threshold: Number,
    transactionCount: Number,
    timeWindow: Number, // in milliseconds
    ipAddress: String,
    userAgent: String
  },

  // Resolution
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolvedAt: {
    type: Date
  },
  resolution: {
    type: String,
    maxlength: [500, 'Resolution notes cannot exceed 500 characters']
  },

  // Actions Taken
  actionsTaken: [{
    action: {
      type: String,
      enum: ['account_blocked', 'transaction_reversed', 'user_notified', 'password_reset_required', 'manual_review', 'no_action']
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }]
}, {
  timestamps: true
});

// Index for faster queries
fraudAlertSchema.index({ user: 1, status: 1 });
fraudAlertSchema.index({ status: 1, severity: 1 });
fraudAlertSchema.index({ alertType: 1 });
fraudAlertSchema.index({ createdAt: -1 });

module.exports = mongoose.model('FraudAlert', fraudAlertSchema);
