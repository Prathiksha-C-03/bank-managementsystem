/**
 * Admin Transactions Page - Transaction monitoring
 */

import { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { FiTrendingUp, FiSearch, FiFilter, FiAlertTriangle } from 'react-icons/fi';
import Card from '../../components/common/Card';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { formatCurrency, formatDate, getStatusColor } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AdminTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: '',
    status: '',
    flagged: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    totalPages: 1
  });
  const [selectedTx, setSelectedTx] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    fetchTransactions();
  }, [filters, pagination.page]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, v]) => v !== '')
        )
      };
      const response = await adminService.getAllTransactions(params);
      setTransactions(response.data?.transactions || []);
      setPagination(prev => ({
        ...prev,
        totalPages: response.data?.pagination?.totalPages || 1
      }));
    } catch (error) {
      console.error('Fetch transactions error:', error);
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const typeOptions = [
    { value: '', label: 'All Types' },
    { value: 'transfer', label: 'Transfer' },
    { value: 'deposit', label: 'Deposit' },
    { value: 'withdrawal', label: 'Withdrawal' }
  ];

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'completed', label: 'Completed' },
    { value: 'pending', label: 'Pending' },
    { value: 'failed', label: 'Failed' }
  ];

  const flaggedOptions = [
    { value: '', label: 'All Transactions' },
    { value: 'true', label: 'Flagged Only' },
    { value: 'false', label: 'Not Flagged' }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">All Transactions</h1>
        <p className="text-gray-600">Monitor and review all system transactions</p>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[150px]">
            <Select
              label="Type"
              value={filters.type}
              onChange={(e) => handleFilterChange('type', e.target.value)}
              options={typeOptions}
            />
          </div>
          <div className="flex-1 min-w-[150px]">
            <Select
              label="Status"
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              options={statusOptions}
            />
          </div>
          <div className="flex-1 min-w-[150px]">
            <Select
              label="Flagged"
              value={filters.flagged}
              onChange={(e) => handleFilterChange('flagged', e.target.value)}
              options={flaggedOptions}
            />
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setFilters({ type: '', status: '', flagged: '' });
              setPagination(prev => ({ ...prev, page: 1 }));
            }}
          >
            Clear Filters
          </Button>
        </div>
      </Card>

      {/* Transactions Table */}
      <Card>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-10 h-10 border-4 border-primary-200 rounded-full animate-spin border-t-primary-600"></div>
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-12">
            <FiTrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-800 mb-2">No transactions found</h3>
            <p className="text-gray-600">Try adjusting your filters</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Reference</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Type</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">From</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">To</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Amount</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Date</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx._id} className={`border-b hover:bg-gray-50 ${tx.isFlagged ? 'bg-red-50' : ''}`}>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {tx.isFlagged && (
                            <FiAlertTriangle className="text-red-500" />
                          )}
                          <span className="font-mono text-sm">{tx.referenceNumber}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="capitalize">{tx.type}</span>
                      </td>
                      <td className="py-3 px-4">
                        {tx.sender ? (
                          <div>
                            <p className="text-sm font-medium">
                              {tx.sender.firstName} {tx.sender.lastName}
                            </p>
                            <p className="text-xs text-gray-500">{tx.sender.accountNumber}</p>
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {tx.receiver ? (
                          <div>
                            <p className="text-sm font-medium">
                              {tx.receiver.firstName} {tx.receiver.lastName}
                            </p>
                            <p className="text-xs text-gray-500">{tx.receiver.accountNumber}</p>
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold">{formatCurrency(tx.amount)}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`badge ${getStatusColor(tx.status)}`}>
                          {tx.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-500">
                        {formatDate(tx.createdAt)}
                      </td>
                      <td className="py-3 px-4">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setSelectedTx(tx);
                            setShowDetailsModal(true);
                          }}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center mt-6 pt-4 border-t">
              <p className="text-sm text-gray-600">
                Page {pagination.page} of {pagination.totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pagination.page === 1}
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pagination.page === pagination.totalPages}
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      {/* Transaction Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedTx(null);
        }}
        title="Transaction Details"
        size="md"
      >
        {selectedTx && (
          <div className="space-y-4">
            {selectedTx.isFlagged && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                <FiAlertTriangle className="text-red-500 w-5 h-5" />
                <div>
                  <p className="font-medium text-red-800">Flagged Transaction</p>
                  <p className="text-sm text-red-600">{selectedTx.flagReason}</p>
                </div>
              </div>
            )}

            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Reference Number</span>
                <span className="font-mono">{selectedTx.referenceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Type</span>
                <span className="capitalize">{selectedTx.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Amount</span>
                <span className="font-semibold text-primary-600">
                  {formatCurrency(selectedTx.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status</span>
                <span className={`badge ${getStatusColor(selectedTx.status)}`}>
                  {selectedTx.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date</span>
                <span>{formatDate(selectedTx.createdAt)}</span>
              </div>
              {selectedTx.category && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Category</span>
                  <span className="capitalize">{selectedTx.category}</span>
                </div>
              )}
              {selectedTx.description && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Description</span>
                  <span>{selectedTx.description}</span>
                </div>
              )}
            </div>

            {/* Sender/Receiver Info */}
            <div className="grid grid-cols-2 gap-4">
              {selectedTx.sender && (
                <div className="bg-blue-50 rounded-xl p-4">
                  <p className="text-sm text-blue-600 mb-2">Sender</p>
                  <p className="font-medium">
                    {selectedTx.sender.firstName} {selectedTx.sender.lastName}
                  </p>
                  <p className="text-sm text-gray-600">{selectedTx.sender.accountNumber}</p>
                </div>
              )}
              {selectedTx.receiver && (
                <div className="bg-green-50 rounded-xl p-4">
                  <p className="text-sm text-green-600 mb-2">Receiver</p>
                  <p className="font-medium">
                    {selectedTx.receiver.firstName} {selectedTx.receiver.lastName}
                  </p>
                  <p className="text-sm text-gray-600">{selectedTx.receiver.accountNumber}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminTransactions;
