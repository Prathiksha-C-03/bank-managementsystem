/**
 * Admin Service - Handles admin API calls
 */

import api from './api';

export const adminService = {
  // Dashboard
  getDashboard: () => api.get('/admin/dashboard'),

  // Users
  getUsers: (params = {}) => api.get('/admin/users', { params }),
  getUserDetails: (id) => api.get(`/admin/users/${id}`),
  toggleBlockUser: (id) => api.put(`/admin/users/${id}/block`),

  // Transactions
  getAllTransactions: (params = {}) => api.get('/admin/transactions', { params }),

  // Fraud Alerts
  getFraudAlerts: (params = {}) => api.get('/admin/fraud-alerts', { params }),
  resolveFraudAlert: (id, data) => api.put(`/admin/fraud-alerts/${id}/resolve`, data)
};
