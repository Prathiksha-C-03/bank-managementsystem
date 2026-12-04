/**
 * AccountCard Component - Display account balance card
 */

import { FiEye, FiEyeOff, FiCopy } from 'react-icons/fi';
import { useState } from 'react';
import { formatCurrency, maskAccountNumber } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AccountCard = ({ user }) => {
  const [showBalance, setShowBalance] = useState(true);
  const [showAccount, setShowAccount] = useState(false);

  const copyAccountNumber = () => {
    navigator.clipboard.writeText(user.accountNumber);
    toast.success('Account number copied!');
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white p-6 shadow-xl">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full transform translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full transform -translate-x-1/2 translate-y-1/2"></div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-primary-200 text-sm">Available Balance</p>
            <div className="flex items-center gap-3">
              <h2 className="text-3xl font-bold">
                {showBalance ? formatCurrency(user.balance) : '₹ ••••••'}
              </h2>
              <button
                onClick={() => setShowBalance(!showBalance)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                {showBalance ? (
                  <FiEyeOff className="w-5 h-5" />
                ) : (
                  <FiEye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            <span className="text-2xl font-bold">S</span>
          </div>
        </div>

        {/* Account Details */}
        <div className="space-y-4">
          <div>
            <p className="text-primary-200 text-sm mb-1">Account Number</p>
            <div className="flex items-center gap-2">
              <span className="font-mono text-lg">
                {showAccount ? user.accountNumber : maskAccountNumber(user.accountNumber)}
              </span>
              <button
                onClick={() => setShowAccount(!showAccount)}
                className="p-1 hover:bg-white/10 rounded transition-colors"
              >
                {showAccount ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              </button>
              <button
                onClick={copyAccountNumber}
                className="p-1 hover:bg-white/10 rounded transition-colors"
              >
                <FiCopy className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-white/20">
            <div>
              <p className="text-primary-200 text-sm">Account Holder</p>
              <p className="font-medium">{user.firstName} {user.lastName}</p>
            </div>
            <div className="text-right">
              <p className="text-primary-200 text-sm">Account Type</p>
              <p className="font-medium capitalize">{user.accountType}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountCard;
