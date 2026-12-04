/**
 * Admin Loans Page - Loan application management
 */

import { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { FiCreditCard, FiCheck, FiX, FiEye } from 'react-icons/fi';
import Card from '../../components/common/Card';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import { formatCurrency, formatDate, getStatusColor, loanTypes } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AdminLoans = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchLoans();
  }, [statusFilter]);

  const fetchLoans = async () => {
    try {
      setLoading(true);
      const params = statusFilter ? { status: statusFilter } : {};
      const response = await adminService.getAllLoans(params);
      setLoans(response.data || []);
    } catch (error) {
      console.error('Fetch loans error:', error);
      toast.error('Failed to load loans');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (loanId) => {
    setActionLoading(true);
    try {
      await adminService.approveLoan(loanId);
      toast.success('Loan approved successfully!');
      fetchLoans();
      setShowDetailsModal(false);
      setSelectedLoan(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve loan');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }
    setActionLoading(true);
    try {
      await adminService.rejectLoan(selectedLoan._id, rejectReason);
      toast.success('Loan rejected');
      fetchLoans();
      setShowRejectModal(false);
      setShowDetailsModal(false);
      setSelectedLoan(null);
      setRejectReason('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject loan');
    } finally {
      setActionLoading(false);
    }
  };

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'active', label: 'Active' },
    { value: 'completed', label: 'Completed' },
    { value: 'rejected', label: 'Rejected' }
  ];

  const pendingCount = loans.filter(l => l.status === 'pending').length;
  const activeCount = loans.filter(l => l.status === 'active').length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Loan Management</h1>
          <p className="text-gray-600">Review and manage loan applications</p>
        </div>
        <div className="w-48">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={statusOptions}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-yellow-50 rounded-xl p-4">
          <p className="text-yellow-600 text-sm">Pending Review</p>
          <p className="text-2xl font-bold text-yellow-700">{pendingCount}</p>
        </div>
        <div className="bg-green-50 rounded-xl p-4">
          <p className="text-green-600 text-sm">Active Loans</p>
          <p className="text-2xl font-bold text-green-700">{activeCount}</p>
        </div>
        <div className="bg-blue-50 rounded-xl p-4">
          <p className="text-blue-600 text-sm">Total Applications</p>
          <p className="text-2xl font-bold text-blue-700">{loans.length}</p>
        </div>
        <div className="bg-purple-50 rounded-xl p-4">
          <p className="text-purple-600 text-sm">Total Amount</p>
          <p className="text-2xl font-bold text-purple-700">
            {formatCurrency(loans.reduce((sum, l) => sum + l.amount, 0))}
          </p>
        </div>
      </div>

      {/* Loans Table */}
      <Card>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-10 h-10 border-4 border-primary-200 rounded-full animate-spin border-t-primary-600"></div>
          </div>
        ) : loans.length === 0 ? (
          <div className="text-center py-12">
            <FiCreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-800 mb-2">No loans found</h3>
            <p className="text-gray-600">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Applicant</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Loan Type</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Amount</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">EMI</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Tenure</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Applied On</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((loan) => (
                  <tr key={loan._id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-gray-800">
                          {loan.user?.firstName} {loan.user?.lastName}
                        </p>
                        <p className="text-sm text-gray-500">{loan.user?.email}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{loanTypes[loan.loanType]?.icon}</span>
                        <span>{loanTypes[loan.loanType]?.name || loan.loanType}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold">{formatCurrency(loan.amount)}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span>{formatCurrency(loan.emiAmount)}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span>{loan.tenure} months</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`badge ${getStatusColor(loan.status)}`}>
                        {loan.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500">
                      {formatDate(loan.applicationDate)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setSelectedLoan(loan);
                            setShowDetailsModal(true);
                          }}
                        >
                          <FiEye />
                        </Button>
                        {loan.status === 'pending' && (
                          <>
                            <Button
                              variant="success"
                              size="sm"
                              onClick={() => handleApprove(loan._id)}
                            >
                              <FiCheck />
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => {
                                setSelectedLoan(loan);
                                setShowRejectModal(true);
                              }}
                            >
                              <FiX />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Loan Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedLoan(null);
        }}
        title="Loan Details"
        size="md"
      >
        {selectedLoan && (
          <div className="space-y-6">
            {/* Applicant Info */}
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="font-medium text-gray-800 mb-3">Applicant Information</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">Name</span>
                  <p className="font-medium">
                    {selectedLoan.user?.firstName} {selectedLoan.user?.lastName}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Email</span>
                  <p className="font-medium">{selectedLoan.user?.email}</p>
                </div>
                <div>
                  <span className="text-gray-500">Account Number</span>
                  <p className="font-mono">{selectedLoan.user?.accountNumber}</p>
                </div>
                <div>
                  <span className="text-gray-500">Current Balance</span>
                  <p className="font-medium text-primary-600">
                    {formatCurrency(selectedLoan.user?.balance || 0)}
                  </p>
                </div>
              </div>
            </div>

            {/* Loan Info */}
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="font-medium text-gray-800 mb-3">Loan Information</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Loan Type</span>
                  <span className="font-medium">
                    {loanTypes[selectedLoan.loanType]?.icon} {loanTypes[selectedLoan.loanType]?.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Loan Amount</span>
                  <span className="font-semibold text-primary-600">
                    {formatCurrency(selectedLoan.amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Interest Rate</span>
                  <span>{selectedLoan.interestRate}% p.a.</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Tenure</span>
                  <span>{selectedLoan.tenure} months</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Monthly EMI</span>
                  <span className="font-semibold">{formatCurrency(selectedLoan.emiAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Total Interest</span>
                  <span>{formatCurrency(selectedLoan.totalInterest)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Total Payable</span>
                  <span className="font-bold">{formatCurrency(selectedLoan.totalPayable)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Status</span>
                  <span className={`badge ${getStatusColor(selectedLoan.status)}`}>
                    {selectedLoan.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Purpose */}
            {selectedLoan.purpose && (
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-medium text-gray-800 mb-2">Purpose</h4>
                <p className="text-sm text-gray-600">{selectedLoan.purpose}</p>
              </div>
            )}

            {/* Actions for pending loans */}
            {selectedLoan.status === 'pending' && (
              <div className="flex gap-3">
                <Button
                  variant="success"
                  className="flex-1"
                  onClick={() => handleApprove(selectedLoan._id)}
                  loading={actionLoading}
                >
                  <FiCheck className="mr-2" /> Approve Loan
                </Button>
                <Button
                  variant="danger"
                  className="flex-1"
                  onClick={() => setShowRejectModal(true)}
                >
                  <FiX className="mr-2" /> Reject Loan
                </Button>
              </div>
            )}

            {/* Rejection reason if rejected */}
            {selectedLoan.status === 'rejected' && selectedLoan.rejectionReason && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h4 className="font-medium text-red-800 mb-2">Rejection Reason</h4>
                <p className="text-sm text-red-600">{selectedLoan.rejectionReason}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={showRejectModal}
        onClose={() => {
          setShowRejectModal(false);
          setRejectReason('');
        }}
        title="Reject Loan Application"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Please provide a reason for rejecting this loan application.
          </p>
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="input"
            rows="4"
            placeholder="Enter rejection reason..."
          ></textarea>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setShowRejectModal(false);
                setRejectReason('');
              }}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={handleReject}
              loading={actionLoading}
            >
              Reject Loan
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminLoans;
