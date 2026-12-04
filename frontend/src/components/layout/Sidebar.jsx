/**
 * Sidebar Component - Dashboard navigation sidebar
 */

import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import {
  FiHome,
  FiSend,
  FiClock,
  FiPieChart,
  FiCreditCard,
  FiUser,
  FiUsers,
  FiAlertTriangle,
  FiBarChart2,
  FiSettings
} from 'react-icons/fi';

const Sidebar = () => {
  const { isAdmin } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();

  const userLinks = [
    { to: '/dashboard', icon: FiHome, label: t('sidebar.dashboard') },
    { to: '/transfer', icon: FiSend, label: t('sidebar.transfer') },
    { to: '/transactions', icon: FiClock, label: t('sidebar.transactions') },
    { to: '/expenses', icon: FiPieChart, label: t('sidebar.expenses') },
    { to: '/loans', icon: FiCreditCard, label: t('sidebar.loans') },
    { to: '/profile', icon: FiUser, label: t('sidebar.profile') }
  ];

  const adminLinks = [
    { to: '/admin', icon: FiBarChart2, label: t('sidebar.dashboard') },
    { to: '/admin/users', icon: FiUsers, label: t('admin.users') },
    { to: '/admin/transactions', icon: FiClock, label: t('admin.transactions') },
    { to: '/admin/loans', icon: FiCreditCard, label: t('admin.loans') },
    { to: '/admin/fraud-alerts', icon: FiAlertTriangle, label: t('admin.fraudAlerts') }
  ];

  const isAdminRoute = location.pathname.startsWith('/admin');
  const links = isAdminRoute && isAdmin ? adminLinks : userLinks;

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-4rem)] p-4 hidden lg:block">
      {/* Navigation Links */}
      <nav className="space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/dashboard' || link.to === '/admin'}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <link.icon className="w-5 h-5" />
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Switch Mode */}
      {isAdmin && (
        <div className="mt-8 pt-4 border-t border-gray-200">
          <NavLink
            to={isAdminRoute ? '/dashboard' : '/admin'}
            className="sidebar-link text-primary-600 hover:bg-primary-50"
          >
            <FiSettings className="w-5 h-5" />
            <span>{isAdminRoute ? 'User Dashboard' : 'Admin Panel'}</span>
          </NavLink>
        </div>
      )}

      {/* Quick Help */}
      <div className="mt-8 p-4 bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl">
        <h4 className="font-semibold text-primary-700 mb-2">Need Help?</h4>
        <p className="text-sm text-primary-600 mb-3">
          Contact our 24/7 support team for any assistance.
        </p>
        <button className="w-full btn btn-primary text-sm py-2">
          Contact Support
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
