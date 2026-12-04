/**
 * Transaction Service - Handles transaction API calls
 */

import api from './api';

export const transactionService = {
  // Transfer funds
  transfer: (data) => api.post('/transactions/transfer', data),

  // Deposit funds
  deposit: (data) => api.post('/transactions/deposit', data),

  // Get transaction history
  getHistory: (params = {}) => api.get('/transactions/history', { params }),

  // Get single transaction
  getTransaction: (id) => api.get(`/transactions/${id}`),

  // Get expense summary
  getExpenseSummary: (params = {}) => api.get('/transactions/expense-summary', { params })
};
