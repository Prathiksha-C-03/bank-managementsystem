/**
 * Dashboard Page - User's main dashboard
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { transactionService } from '../services/transactionService';
import { FiArrowUpRight, FiArrowDownLeft, FiActivity, FiTrendingUp } from 'react-icons/fi';
import AccountCard from '../components/dashboard/AccountCard';
import QuickActions from '../components/dashboard/QuickActions';
import TransactionItem from '../components/dashboard/TransactionItem';
import StatCard from '../components/common/StatCard';
import Card from '../components/common/Card';
import { formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user, refreshUser } = useAuth();
  const { t } = useTranslation();
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState({
    totalSent: 0,
    totalReceived: 0,
    transactionCount: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch recent transactions
      const txnResponse = await transactionService.getHistory({ limit: 5 });
      setTransactions(txnResponse.data || []);

      // Calculate stats from transactions
      const allTxnResponse = await transactionService.getHistory({ limit: 100 });
      const allTransactions = allTxnResponse.data || [];
      
      let totalSent = 0;
      let totalReceived = 0;
      
      allTransactions.forEach(txn => {
        if (txn.direction === 'debit') {
          totalSent += txn.amount;
        } else {
          totalReceived += txn.amount;
        }
      });

      setStats({
        totalSent,
        totalReceived,
        transactionCount: allTransactions.length
      });

      // Refresh user data for updated balance
      await refreshUser();
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {t('dashboard.welcomeBack')}, {user?.firstName}! 👋
          </h1>
          <p className="text-gray-600">{t('dashboard.accountOverview')}</p>
        </div>
        <div className="flex gap-3">
          <Link to="/transfer" className="btn btn-primary">
            <FiArrowUpRight className="mr-2" />
            {t('dashboard.sendMoney')}
          </Link>
        </div>
      </div>

      {/* Account Card & Stats */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AccountCard user={user} />
        </div>
        <div className="space-y-4">
          <StatCard
            title={t('dashboard.totalSent')}
            value={formatCurrency(stats.totalSent)}
            icon={FiArrowUpRight}
            iconBg="bg-red-100"
            iconColor="text-red-600"
          />
          <StatCard
            title={t('dashboard.totalReceived')}
            value={formatCurrency(stats.totalReceived)}
            icon={FiArrowDownLeft}
            iconBg="bg-green-100"
            iconColor="text-green-600"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <Card title={t('dashboard.quickActions')}>
        <QuickActions />
      </Card>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title={t('dashboard.accountBalance')}
          value={formatCurrency(user?.balance || 0)}
          subtitle={t('dashboard.availableBalance')}
          icon={FiActivity}
          iconBg="bg-primary-100"
          iconColor="text-primary-600"
        />
        <StatCard
          title={t('dashboard.totalTransactions')}
          value={stats.transactionCount}
          subtitle={t('dashboard.allTime')}
          icon={FiArrowUpRight}
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
        />
        <StatCard
          title="Net Flow"
          value={formatCurrency(stats.totalReceived - stats.totalSent)}
          subtitle={stats.totalReceived > stats.totalSent ? 'Positive' : 'Negative'}
          icon={FiTrendingUp}
          iconBg={stats.totalReceived > stats.totalSent ? 'bg-green-100' : 'bg-red-100'}
          iconColor={stats.totalReceived > stats.totalSent ? 'text-green-600' : 'text-red-600'}
        />
      </div>

      {/* Recent Transactions */}
      <Card
        title={t('dashboard.recentTransactions')}
        subtitle="Your latest financial activity"
        action={
          <Link to="/transactions" className="text-primary-600 hover:text-primary-700 font-medium text-sm">
            {t('dashboard.viewAll')}
          </Link>
        }
      >
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-4 border-primary-200 rounded-full animate-spin border-t-primary-600"></div>
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-8">
            <FiActivity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">{t('dashboard.noTransactions')}</p>
            <Link to="/transfer" className="text-primary-600 font-medium hover:underline">
              {t('dashboard.sendMoney')}
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {transactions.map((transaction) => (
              <TransactionItem
                key={transaction._id}
                transaction={transaction}
                userId={user._id}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default Dashboard;
