/**
 * App.jsx - Main application component with routing
 * 
 * This file sets up the application's routing structure,
 * including public routes, protected user routes, and admin routes.
 */

import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layout Components
import DashboardLayout from './components/layout/DashboardLayout';

// Common Components
import Loading from './components/common/Loading';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public Pages
import { 
  Home, 
  Login, 
  Register, 
  Dashboard, 
  Transfer, 
  Deposit,
  Transactions, 
  Expenses, 
  Loans, 
  Profile 
} from './pages';

// Admin Pages
import { 
  AdminDashboard, 
  AdminUsers, 
  AdminTransactions, 
  AdminLoans, 
  AdminFraudAlerts 
} from './pages/admin';

/**
 * Main App Component
 * Handles all application routing with authentication guards
 */
const App = () => {
  const { loading } = useAuth();

  // Show loading spinner while checking authentication state
  if (loading) {
    return <Loading fullScreen />;
  }

  return (
    <Routes>
      {/* ===================== */}
      {/* PUBLIC ROUTES */}
      {/* ===================== */}
      
      {/* Landing Page */}
      <Route path="/" element={<Home />} />
      
      {/* Authentication Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ===================== */}
      {/* PROTECTED USER ROUTES */}
      {/* ===================== */}
      
      {/* User Dashboard & Features - Wrapped in DashboardLayout */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/transfer"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Transfer />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/deposit"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Deposit />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/transactions"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Transactions />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/expenses"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Expenses />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/loans"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Loans />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Profile />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* ===================== */}
      {/* ADMIN ROUTES */}
      {/* ===================== */}
      
      {/* Admin Dashboard */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <DashboardLayout>
              <AdminDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute adminOnly>
            <DashboardLayout>
              <AdminDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Admin User Management */}
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute adminOnly>
            <DashboardLayout>
              <AdminUsers />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Admin Transaction Monitoring */}
      <Route
        path="/admin/transactions"
        element={
          <ProtectedRoute adminOnly>
            <DashboardLayout>
              <AdminTransactions />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Admin Loan Management */}
      <Route
        path="/admin/loans"
        element={
          <ProtectedRoute adminOnly>
            <DashboardLayout>
              <AdminLoans />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Admin Fraud Alerts */}
      <Route
        path="/admin/fraud-alerts"
        element={
          <ProtectedRoute adminOnly>
            <DashboardLayout>
              <AdminFraudAlerts />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* ===================== */}
      {/* FALLBACK ROUTES */}
      {/* ===================== */}
      
      {/* 404 - Redirect to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
