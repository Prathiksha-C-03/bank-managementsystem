/**
 * Admin Dashboard Page - Overview of system statistics
 */

import { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { FiUsers, FiDollarSign, FiTrendingUp, FiAlertTriangle, FiCreditCard } from 'react-icons/fi';
import Card from '../../components/common/Card';
import StatCard from '../../components/common/StatCard';
import { formatCurrency, formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await adminService.getDashboardStats();
      setStats(response.data);
    } catch (error) {
      console.error('Fetch stats error:', error);
      toast.error('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary-200 rounded-full animate-spin border-t-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
        <p className="text-gray-600">System overview and statistics</p>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats?.users?.total || 0}
          icon={FiUsers}
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
          subtitle={`${stats?.users?.active || 0} active`}
        />
        <StatCard
          title="Total Transactions"
          value={stats?.transactions?.total || 0}
          icon={FiTrendingUp}
          iconBg="bg-green-100"
          iconColor="text-green-600"
          subtitle="All time"
        />
        <StatCard
          title="Transaction Volume"
          value={formatCurrency(stats?.transactions?.volume || 0)}
          icon={FiDollarSign}
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
          subtitle="Total processed"
        />
        <StatCard
          title="Fraud Alerts"
          value={stats?.fraudAlerts?.pending || 0}
          icon={FiAlertTriangle}
          iconBg="bg-red-100"
          iconColor="text-red-600"
          subtitle="Pending review"
        />
      </div>

      {/* Loan Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Loan Statistics">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-yellow-50 rounded-xl p-4">
              <p className="text-yellow-600 text-sm">Pending Applications</p>
              <p className="text-2xl font-bold text-yellow-700">
                {stats?.loans?.pending || 0}
              </p>
            </div>
            <div className="bg-green-50 rounded-xl p-4">
              <p className="text-green-600 text-sm">Active Loans</p>
              <p className="text-2xl font-bold text-green-700">
                {stats?.loans?.active || 0}
              </p>
            </div>
            <div className="bg-blue-50 rounded-xl p-4">
              <p className="text-blue-600 text-sm">Total Disbursed</p>
              <p className="text-2xl font-bold text-blue-700">
                {formatCurrency(stats?.loans?.totalDisbursed || 0)}
              </p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-gray-600 text-sm">Completed Loans</p>
              <p className="text-2xl font-bold text-gray-700">
                {stats?.loans?.completed || 0}
              </p>
            </div>
          </div>
        </Card>

        <Card title="User Breakdown">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <FiUsers className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">Active Users</p>
                  <p className="text-sm text-gray-500">Can access all features</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-green-600">
                {stats?.users?.active || 0}
              </span>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <FiUsers className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">Blocked Users</p>
                  <p className="text-sm text-gray-500">Access restricted</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-red-600">
                {stats?.users?.blocked || 0}
              </span>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <FiUsers className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">Admins</p>
                  <p className="text-sm text-gray-500">Full system access</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-purple-600">
                {stats?.users?.admins || 0}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Recent Transactions">
          {stats?.recentTransactions?.length > 0 ? (
            <div className="space-y-3">
              {stats.recentTransactions.slice(0, 5).map((tx) => (
                <div
                  key={tx._id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-800 text-sm">
                      {tx.type === 'transfer' ? 'Transfer' : 'Deposit'}
                    </p>
                    <p className="text-xs text-gray-500">{formatDate(tx.createdAt)}</p>
                  </div>
                  <span className={`font-semibold ${
                    tx.type === 'deposit' ? 'text-green-600' : 'text-gray-800'
                  }`}>
                    {formatCurrency(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No recent transactions</p>
          )}
        </Card>

        <Card title="Recent Fraud Alerts">
          {stats?.recentFraudAlerts?.length > 0 ? (
            <div className="space-y-3">
              {stats.recentFraudAlerts.slice(0, 5).map((alert) => (
                <div
                  key={alert._id}
                  className="flex items-center justify-between p-3 bg-red-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{alert.type}</p>
                    <p className="text-xs text-gray-500">{formatDate(alert.createdAt)}</p>
                  </div>
                  <span className={`badge ${
                    alert.severity === 'high' ? 'bg-red-100 text-red-700' :
                    alert.severity === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {alert.severity}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No recent alerts</p>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
