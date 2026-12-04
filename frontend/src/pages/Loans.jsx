/**
 * Loans Page - Loan management and application
 */

import { useState, useEffect } from 'react';
import { loanService } from '../services/loanService';
import { FiCreditCard, FiPercent, FiPlus, FiClock, FiCheck, FiX } from 'react-icons/fi';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Modal from '../components/common/Modal';
import StatCard from '../components/common/StatCard';
import { formatCurrency, formatDate, getStatusColor, loanTypes } from '../utils/helpers';
import toast from 'react-hot-toast';

const Loans = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showCalculatorModal, setShowCalculatorModal] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [showPayEmiModal, setShowPayEmiModal] = useState(false);

  // Application form state
  const [applyForm, setApplyForm] = useState({
    loanType: 'personal',
    amount: '',
    tenure: '',
    purpose: ''
  });
  const [applyLoading, setApplyLoading] = useState(false);

  // EMI calculator state
  const [calcForm, setCalcForm] = useState({
    loanType: 'personal',
    amount: '',
    tenure: ''
  });
  const [emiResult, setEmiResult] = useState(null);
  const [calcLoading, setCalcLoading] = useState(false);

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      setLoading(true);
      const response = await loanService.getMyLoans();
      setLoans(response.data || []);
    } catch (error) {
      console.error('Fetch loans error:', error);
      toast.error('Failed to load loans');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setApplyLoading(true);
    try {
      await loanService.apply({
        ...applyForm,
        amount: parseFloat(applyForm.amount),
        tenure: parseInt(applyForm.tenure)
      });
      toast.success('Loan application submitted successfully!');
      setShowApplyModal(false);
      setApplyForm({ loanType: 'personal', amount: '', tenure: '', purpose: '' });
      fetchLoans();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplyLoading(false);
    }
  };

  const calculateEMI = async () => {
    if (!calcForm.amount || !calcForm.tenure) {
      toast.error('Please fill all fields');
      return;
    }
    setCalcLoading(true);
    try {
      const response = await loanService.calculateEMI({
        ...calcForm,
        amount: parseFloat(calcForm.amount),
        tenure: parseInt(calcForm.tenure)
      });
      setEmiResult(response.data);
    } catch (error) {
      toast.error('Failed to calculate EMI');
    } finally {
      setCalcLoading(false);
    }
  };

  const handlePayEmi = async () => {
    if (!selectedLoan) return;
    try {
      await loanService.payEMI(selectedLoan._id);
      toast.success('EMI paid successfully!');
      setShowPayEmiModal(false);
      setSelectedLoan(null);
      fetchLoans();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to pay EMI');
    }
  };

  const loanTypeOptions = Object.entries(loanTypes).map(([value, { name }]) => ({
    value,
    label: name
  }));

  const tenureOptions = [
    { value: '6', label: '6 Months' },
    { value: '12', label: '12 Months' },
    { value: '24', label: '24 Months' },
    { value: '36', label: '36 Months' },
    { value: '48', label: '48 Months' },
    { value: '60', label: '60 Months' },
    { value: '120', label: '120 Months (10 Years)' },
    { value: '180', label: '180 Months (15 Years)' },
    { value: '240', label: '240 Months (20 Years)' }
  ];

  const activeLoans = loans.filter(l => l.status === 'active');
  const pendingLoans = loans.filter(l => l.status === 'pending');

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Loans</h1>
          <p className="text-gray-600">Manage your loans and apply for new ones</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setShowCalculatorModal(true)}>
            <FiPercent className="mr-2" />
            EMI Calculator
          </Button>
          <Button variant="primary" onClick={() => setShowApplyModal(true)}>
            <FiPlus className="mr-2" />
            Apply for Loan
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Active Loans"
          value={activeLoans.length}
          icon={FiCreditCard}
          iconBg="bg-green-100"
          iconColor="text-green-600"
        />
        <StatCard
          title="Pending Applications"
          value={pendingLoans.length}
          icon={FiClock}
          iconBg="bg-yellow-100"
          iconColor="text-yellow-600"
        />
        <StatCard
          title="Total Outstanding"
          value={formatCurrency(activeLoans.reduce((sum, l) => sum + l.outstandingAmount, 0))}
          icon={FiCreditCard}
          iconBg="bg-red-100"
          iconColor="text-red-600"
        />
      </div>

      {/* Loans List */}
      <Card title="Your Loans">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-10 h-10 border-4 border-primary-200 rounded-full animate-spin border-t-primary-600"></div>
          </div>
        ) : loans.length === 0 ? (
          <div className="text-center py-12">
            <FiCreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-800 mb-2">No loans yet</h3>
            <p className="text-gray-600 mb-4">Apply for a loan to get started</p>
            <Button variant="primary" onClick={() => setShowApplyModal(true)}>
              <FiPlus className="mr-2" />
              Apply Now
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {loans.map((loan) => (
              <div
                key={loan._id}
                className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center text-2xl">
                      {loanTypes[loan.loanType]?.icon || '🏦'}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {loanTypes[loan.loanType]?.name || loan.loanType}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Applied on {formatDate(loan.applicationDate)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`badge ${getStatusColor(loan.status)}`}>
                      {loan.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-4 border-t">
                  <div>
                    <p className="text-sm text-gray-500">Loan Amount</p>
                    <p className="font-semibold">{formatCurrency(loan.amount)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">EMI Amount</p>
                    <p className="font-semibold">{formatCurrency(loan.emiAmount)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Interest Rate</p>
                    <p className="font-semibold">{loan.interestRate}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Tenure</p>
                    <p className="font-semibold">{loan.tenure} months</p>
                  </div>
                </div>

                {loan.status === 'active' && (
                  <div className="mt-4 pt-4 border-t flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">
                        EMIs Paid: {loan.paidEmis}/{loan.tenure} | Outstanding: {formatCurrency(loan.outstandingAmount)}
                      </p>
                      {loan.nextEmiDate && (
                        <p className="text-sm text-gray-500">
                          Next EMI: {formatDate(loan.nextEmiDate)}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => {
                        setSelectedLoan(loan);
                        setShowPayEmiModal(true);
                      }}
                    >
                      Pay EMI
                    </Button>
                  </div>
                )}

                {loan.status === 'rejected' && loan.rejectionReason && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm text-red-600">
                      <strong>Rejection Reason:</strong> {loan.rejectionReason}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Apply for Loan Modal */}
      <Modal
        isOpen={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        title="Apply for Loan"
        size="md"
      >
        <form onSubmit={handleApply}>
          <Select
            label="Loan Type"
            name="loanType"
            value={applyForm.loanType}
            onChange={(e) => setApplyForm(prev => ({ ...prev, loanType: e.target.value }))}
            options={loanTypeOptions}
          />
          
          <div className="bg-blue-50 p-3 rounded-lg mb-4">
            <p className="text-sm text-blue-700">
              Interest Rate: <strong>{loanTypes[applyForm.loanType]?.rate || 12}% p.a.</strong>
            </p>
          </div>

          <Input
            label="Loan Amount (₹)"
            type="number"
            name="amount"
            value={applyForm.amount}
            onChange={(e) => setApplyForm(prev => ({ ...prev, amount: e.target.value }))}
            placeholder="Enter loan amount"
            min="1000"
            max="10000000"
            required
          />

          <Select
            label="Tenure"
            name="tenure"
            value={applyForm.tenure}
            onChange={(e) => setApplyForm(prev => ({ ...prev, tenure: e.target.value }))}
            options={tenureOptions}
            placeholder="Select tenure"
          />

          <div className="mb-4">
            <label className="label">Purpose (Optional)</label>
            <textarea
              name="purpose"
              value={applyForm.purpose}
              onChange={(e) => setApplyForm(prev => ({ ...prev, purpose: e.target.value }))}
              className="input"
              rows="3"
              placeholder="Describe the purpose of this loan"
            ></textarea>
          </div>

          <div className="flex gap-3 mt-6">
            <Button variant="secondary" type="button" onClick={() => setShowApplyModal(false)} className="flex-1">
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={applyLoading} className="flex-1">
              Submit Application
            </Button>
          </div>
        </form>
      </Modal>

      {/* EMI Calculator Modal */}
      <Modal
        isOpen={showCalculatorModal}
        onClose={() => {
          setShowCalculatorModal(false);
          setEmiResult(null);
        }}
        title="EMI Calculator"
        size="md"
      >
        <div className="space-y-4">
          <Select
            label="Loan Type"
            name="loanType"
            value={calcForm.loanType}
            onChange={(e) => setCalcForm(prev => ({ ...prev, loanType: e.target.value }))}
            options={loanTypeOptions}
          />

          <Input
            label="Loan Amount (₹)"
            type="number"
            value={calcForm.amount}
            onChange={(e) => setCalcForm(prev => ({ ...prev, amount: e.target.value }))}
            placeholder="Enter loan amount"
          />

          <Select
            label="Tenure"
            name="tenure"
            value={calcForm.tenure}
            onChange={(e) => setCalcForm(prev => ({ ...prev, tenure: e.target.value }))}
            options={tenureOptions}
            placeholder="Select tenure"
          />

          <Button variant="primary" onClick={calculateEMI} loading={calcLoading} className="w-full">
            <FiPercent className="mr-2" />
            Calculate EMI
          </Button>

          {emiResult && (
            <div className="bg-gray-50 rounded-xl p-6 mt-4 animate-fade-in">
              <h3 className="font-semibold text-gray-800 mb-4">EMI Breakdown</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Monthly EMI</span>
                  <span className="font-bold text-xl text-primary-600">
                    {formatCurrency(emiResult.emiAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Principal Amount</span>
                  <span className="font-medium">{formatCurrency(emiResult.loanAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Interest Rate</span>
                  <span className="font-medium">{emiResult.interestRate}% p.a.</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Interest</span>
                  <span className="font-medium text-red-600">
                    {formatCurrency(emiResult.totalInterest)}
                  </span>
                </div>
                <div className="border-t pt-3 flex justify-between">
                  <span className="text-gray-800 font-medium">Total Payable</span>
                  <span className="font-bold text-gray-800">
                    {formatCurrency(emiResult.totalPayable)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Pay EMI Confirmation Modal */}
      <Modal
        isOpen={showPayEmiModal}
        onClose={() => {
          setShowPayEmiModal(false);
          setSelectedLoan(null);
        }}
        title="Pay EMI"
        size="sm"
      >
        {selectedLoan && (
          <div>
            <p className="text-gray-600 mb-4">
              Are you sure you want to pay EMI #{selectedLoan.paidEmis + 1} of{' '}
              <strong>{formatCurrency(selectedLoan.emiAmount)}</strong>?
            </p>
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">Loan Type</span>
                <span className="font-medium">{loanTypes[selectedLoan.loanType]?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">EMI Amount</span>
                <span className="font-bold text-primary-600">
                  {formatCurrency(selectedLoan.emiAmount)}
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={() => {
                  setShowPayEmiModal(false);
                  setSelectedLoan(null);
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button variant="success" onClick={handlePayEmi} className="flex-1">
                <FiCheck className="mr-2" />
                Pay Now
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Loans;
