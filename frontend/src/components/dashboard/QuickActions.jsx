/**
 * QuickActions Component - Quick action buttons
 */

import { Link } from 'react-router-dom';
import { FiSend, FiDownload, FiCreditCard, FiPieChart } from 'react-icons/fi';

const actions = [
  {
    to: '/transfer',
    icon: FiSend,
    label: 'Transfer',
    color: 'bg-blue-500',
    hoverColor: 'hover:bg-blue-600'
  },
  {
    to: '/deposit',
    icon: FiDownload,
    label: 'Deposit',
    color: 'bg-green-500',
    hoverColor: 'hover:bg-green-600'
  },
  {
    to: '/loans',
    icon: FiCreditCard,
    label: 'Loans',
    color: 'bg-purple-500',
    hoverColor: 'hover:bg-purple-600'
  },
  {
    to: '/expenses',
    icon: FiPieChart,
    label: 'Expenses',
    color: 'bg-orange-500',
    hoverColor: 'hover:bg-orange-600'
  }
];

const QuickActions = () => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {actions.map((action) => (
        <Link
          key={action.to}
          to={action.to}
          className={`${action.color} ${action.hoverColor} text-white rounded-xl p-4 text-center transition-all duration-200 transform hover:scale-105 shadow-lg`}
        >
          <action.icon className="w-8 h-8 mx-auto mb-2" />
          <span className="font-medium">{action.label}</span>
        </Link>
      ))}
    </div>
  );
};

export default QuickActions;
