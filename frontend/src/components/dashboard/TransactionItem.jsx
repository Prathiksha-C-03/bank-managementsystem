/**
 * TransactionItem Component - Single transaction display
 */

import { FiArrowUpRight, FiArrowDownLeft, FiCreditCard } from 'react-icons/fi';
import { formatCurrency, formatDateTime, categoryIcons } from '../../utils/helpers';

const TransactionItem = ({ transaction, userId }) => {
  const isDebit = transaction.sender?._id === userId || transaction.direction === 'debit';
  const isTransfer = transaction.type === 'transfer';
  
  const getIcon = () => {
    if (isTransfer) {
      return isDebit ? FiArrowUpRight : FiArrowDownLeft;
    }
    return FiCreditCard;
  };

  const Icon = getIcon();

  const getPartyName = () => {
    if (isTransfer) {
      if (isDebit) {
        return transaction.receiver?.firstName 
          ? `To ${transaction.receiver.firstName} ${transaction.receiver.lastName}`
          : `To ${transaction.receiverAccount}`;
      } else {
        return transaction.sender?.firstName
          ? `From ${transaction.sender.firstName} ${transaction.sender.lastName}`
          : `From ${transaction.senderAccount}`;
      }
    }
    return transaction.description || transaction.type;
  };

  return (
    <div className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
          isDebit ? 'bg-red-100' : 'bg-green-100'
        }`}>
          <Icon className={`w-6 h-6 ${isDebit ? 'text-red-600' : 'text-green-600'}`} />
        </div>
        <div>
          <p className="font-medium text-gray-800">{getPartyName()}</p>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>{formatDateTime(transaction.createdAt)}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              {categoryIcons[transaction.category] || '📋'}
              {transaction.category}
            </span>
          </div>
        </div>
      </div>
      <div className="text-right">
        <p className={`font-semibold ${isDebit ? 'text-red-600' : 'text-green-600'}`}>
          {isDebit ? '-' : '+'}{formatCurrency(transaction.amount)}
        </p>
        <p className="text-xs text-gray-500 capitalize">
          {transaction.status}
          {transaction.isFlagged && (
            <span className="ml-2 text-orange-500">⚠️</span>
          )}
        </p>
      </div>
    </div>
  );
};

export default TransactionItem;
