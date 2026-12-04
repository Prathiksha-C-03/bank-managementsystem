/**
 * Auth Service - Handles authentication API calls
 */

import api from './api';

export const authService = {
  // Register new user
  register: (userData) => api.post('/auth/register', userData),

  // Login user
  login: (credentials) => api.post('/auth/login', credentials),

  // Get current user profile
  getProfile: () => api.get('/auth/profile'),

  // Update profile
  updateProfile: (data) => api.put('/auth/profile', data),

  // Change password
  changePassword: (data) => api.put('/auth/change-password', data)
};
