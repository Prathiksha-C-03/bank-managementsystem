/**
 * Loan Service - Handles loan API calls
 */

import api from './api';

export const loanService = {
  // Calculate EMI
  calculateEMI: (data) => api.post('/loans/calculate-emi', data),

  // Apply for loan
  apply: (data) => api.post('/loans/apply', data),

  // Get my loans
  getMyLoans: (params = {}) => api.get('/loans/my-loans', { params }),

  // Get loan details
  getLoanDetails: (id) => api.get(`/loans/${id}`),

  // Pay EMI
  payEMI: (loanId) => api.post(`/loans/${loanId}/pay-emi`),

  // Admin: Get all loans
  getAllLoans: (params = {}) => api.get('/loans/all', { params }),

  // Admin: Approve loan
  approveLoan: (id) => api.put(`/loans/${id}/approve`),

  // Admin: Reject loan
  rejectLoan: (id, reason) => api.put(`/loans/${id}/reject`, { reason })
};
