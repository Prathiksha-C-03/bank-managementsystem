/**
 * Utility Functions
 */

// Format currency in INR
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
};

// Format date
export const formatDate = (date, options = {}) => {
  const defaultOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options
  };
  return new Date(date).toLocaleDateString('en-IN', defaultOptions);
};

// Format date with time
export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Get relative time
export const getRelativeTime = (date) => {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now - past;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHour < 24) return `${diffHour}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return formatDate(date);
};

// Truncate text
export const truncate = (text, length = 50) => {
  if (!text) return '';
  return text.length > length ? text.substring(0, length) + '...' : text;
};

// Mask account number
export const maskAccountNumber = (accountNumber) => {
  if (!accountNumber) return '';
  return `****${accountNumber.slice(-4)}`;
};

// Get initials from name
export const getInitials = (firstName, lastName) => {
  return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
};

// Validate email
export const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// Validate phone
export const isValidPhone = (phone) => {
  return /^[0-9]{10}$/.test(phone);
};

// Generate random color for avatars
export const getAvatarColor = (name) => {
  const colors = [
    'bg-blue-500',
    'bg-green-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-teal-500',
    'bg-orange-500',
    'bg-cyan-500'
  ];
  const index = name?.charCodeAt(0) % colors.length || 0;
  return colors[index];
};

// Get transaction status color
export const getStatusColor = (status) => {
  const colors = {
    completed: 'badge-success',
    pending: 'badge-warning',
    failed: 'badge-danger',
    cancelled: 'badge-danger',
    flagged: 'badge-danger',
    active: 'badge-success',
    approved: 'badge-success',
    rejected: 'badge-danger',
    closed: 'badge-info',
    new: 'badge-warning',
    investigating: 'badge-info',
    resolved: 'badge-success',
    false_positive: 'badge-info',
    confirmed_fraud: 'badge-danger'
  };
  return colors[status] || 'badge-info';
};

// Get severity color
export const getSeverityColor = (severity) => {
  const colors = {
    low: 'text-green-600 bg-green-100',
    medium: 'text-yellow-600 bg-yellow-100',
    high: 'text-orange-600 bg-orange-100',
    critical: 'text-red-600 bg-red-100'
  };
  return colors[severity] || 'text-gray-600 bg-gray-100';
};

// Category icons mapping
export const categoryIcons = {
  salary: '💰',
  food: '🍔',
  transport: '🚗',
  utilities: '💡',
  entertainment: '🎬',
  shopping: '🛍️',
  healthcare: '🏥',
  education: '📚',
  rent: '🏠',
  transfer: '💸',
  loan: '🏦',
  other: '📋'
};

// Loan type descriptions
export const loanTypes = {
  personal: { name: 'Personal Loan', rate: 12, icon: '👤' },
  education: { name: 'Education Loan', rate: 8, icon: '📚' },
  home: { name: 'Home Loan', rate: 7.5, icon: '🏠' },
  vehicle: { name: 'Vehicle Loan', rate: 9, icon: '🚗' },
  business: { name: 'Business Loan', rate: 14, icon: '💼' }
};
