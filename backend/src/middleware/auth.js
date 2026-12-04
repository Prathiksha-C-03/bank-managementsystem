/**
 * Authentication Middleware
 * Protects routes and verifies JWT tokens
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { errorResponse } = require('../utils/responseHelper');

/**
 * Protect routes - Verify JWT token
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
      return errorResponse(res, 401, 'Access denied. No token provided.');
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from token
      const user = await User.findById(decoded.id).select('-password');

      if (!user) {
        return errorResponse(res, 401, 'User not found. Token is invalid.');
      }

      // Check if user is blocked
      if (user.isBlocked) {
        return errorResponse(res, 403, 'Your account has been blocked. Please contact support.');
      }

      // Check if user is active
      if (!user.isActive) {
        return errorResponse(res, 403, 'Your account is inactive. Please contact support.');
      }

      // Attach user to request object
      req.user = user;
      next();
    } catch (error) {
      return errorResponse(res, 401, 'Invalid or expired token.');
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    return errorResponse(res, 500, 'Server error in authentication.');
  }
};

/**
 * Authorize roles - Check user role
 * @param  {...String} roles - Allowed roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return errorResponse(
        res,
        403,
        `Access denied. Role '${req.user.role}' is not authorized to access this resource.`
      );
    }
    next();
  };
};

/**
 * Check if user owns the resource or is admin
 * @param {String} userIdField - Field name containing user ID in request params
 */
const checkOwnership = (userIdField = 'userId') => {
  return (req, res, next) => {
    const resourceUserId = req.params[userIdField] || req.body[userIdField];
    
    // Allow if admin or resource owner
    if (req.user.role === 'admin' || req.user._id.toString() === resourceUserId) {
      next();
    } else {
      return errorResponse(res, 403, 'Access denied. You can only access your own resources.');
    }
  };
};

module.exports = {
  protect,
  authorize,
  checkOwnership
};
