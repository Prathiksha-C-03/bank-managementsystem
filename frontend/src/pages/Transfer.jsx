/**
 * Transfer Page - Money transfer functionality
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { transactionService } from '../services/transactionService';
import { FiSend, FiUser, FiDollarSign, FiFileText, FiTag, FiCheck } from 'react-icons/fi';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Button from '../components/common/Button';
import { formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';

const Transfer = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    receiverAccount: '',
    amount: '',
    description: '',
    category: 'transfer'
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [transferResult, setTransferResult] = useState(null);

  const categories = [
    { value: 'transfer', label: 'General Transfer' },
    { value: 'food', label: 'Food & Dining' },
    { value: 'transport', label: 'Transportation' },
    { value: 'utilities', label: 'Utilities' },
    { value: 'entertainment', label: 'Entertainment' },
    { value: 'shopping', label: 'Shopping' },
    { value: 'healthcare', label: 'Healthcare' },
    { value: 'education', label: 'Education' },
    { value: 'rent', label: 'Rent' },
    { value: 'other', label: 'Other' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.receiverAccount.trim()) {
      newErrors.receiverAccount = 'Receiver account number is required';
    }
    if (!formData.amount) {
      newErrors.amount = 'Amount is required';
    } else if (parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    } else if (parseFloat(formData.amount) > user.balance) {
      newErrors.amount = 'Insufficient balance';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    setLoading(true);
    try {
      const response = await transactionService.transfer({
        ...formData,
        amount: parseFloat(formData.amount)
      });
      
      setTransferResult(response.data);
      setSuccess(true);
      await refreshUser();
      toast.success('Transfer successful!');
    } catch (error) {
      const message = error.response?.data?.message || 'Transfer failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleNewTransfer = () => {
    setSuccess(false);
    setTransferResult(null);
    setFormData({
      receiverAccount: '',
      amount: '',
      description: '',
      category: 'transfer'
    });
  };

  if (success && transferResult) {
    return (
      <div className="max-w-lg mx-auto animate-fade-in">
        <Card>
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiCheck className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Transfer Successful!</h2>
            <p className="text-gray-600 mb-6">Your money has been sent successfully.</p>
            
            <div className="bg-gray-50 rounded-xl p-6 mb-6 text-left">
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount</span>
                  <span className="font-semibold text-gray-800">
                    {formatCurrency(transferResult.transaction.amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">To Account</span>
                  <span className="font-mono text-gray-800">
                    {transferResult.transaction.receiverAccount}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Reference</span>
                  <span className="font-mono text-xs text-gray-800">
                    {transferResult.transaction.referenceNumber}
                  </span>
                </div>
                <div className="border-t pt-4 flex justify-between">
                  <span className="text-gray-600">New Balance</span>
                  <span className="font-bold text-primary-600">
                    {formatCurrency(transferResult.newBalance)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <Button variant="outline" className="flex-1" onClick={handleNewTransfer}>
                New Transfer
              </Button>
              <Button variant="primary" className="flex-1" onClick={() => navigate('/dashboard')}>
                Go to Dashboard
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Transfer Money</h1>
        <p className="text-gray-600">Send money to another SmartBank account</p>
      </div>

      {/* Balance Info */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl p-4 mb-6">
        <p className="text-primary-200 text-sm">Available Balance</p>
        <p className="text-2xl font-bold">{formatCurrency(user?.balance || 0)}</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <Input
            label="Receiver Account Number"
            type="text"
            name="receiverAccount"
            placeholder="Enter account number (e.g., SB12345678901)"
            value={formData.receiverAccount}
            onChange={handleChange}
            error={errors.receiverAccount}
            icon={FiUser}
          />

          <Input
            label="Amount (₹)"
            type="number"
            name="amount"
            placeholder="Enter amount"
            value={formData.amount}
            onChange={handleChange}
            error={errors.amount}
            icon={FiDollarSign}
            min="1"
            step="0.01"
          />

          <Select
            label="Category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            options={categories}
          />

          <Input
            label="Description (Optional)"
            type="text"
            name="description"
            placeholder="What's this transfer for?"
            value={formData.description}
            onChange={handleChange}
            icon={FiFileText}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-4"
            loading={loading}
          >
            <FiSend className="mr-2" />
            Send Money
          </Button>
        </form>
      </Card>

      {/* Quick Tips */}
      <div className="mt-6 p-4 bg-blue-50 rounded-xl">
        <h3 className="font-semibold text-blue-800 mb-2">💡 Quick Tips</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Double-check the account number before sending</li>
          <li>• Transfers are processed instantly</li>
          <li>• You'll receive a confirmation after each transfer</li>
        </ul>
      </div>
    </div>
  );
};

export default Transfer;
