/**
 * Deposit Page - Deposit funds (for demo purposes)
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { transactionService } from '../services/transactionService';
import { FiDownload, FiCheck } from 'react-icons/fi';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';

const Deposit = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [result, setResult] = useState(null);

  const quickAmounts = [1000, 5000, 10000, 25000, 50000, 100000];

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    
    setLoading(true);
    try {
      const response = await transactionService.deposit({
        amount: parseFloat(amount),
        description: description || 'Cash deposit'
      });
      
      setResult(response.data);
      setSuccess(true);
      await refreshUser();
      toast.success('Deposit successful!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Deposit failed');
    } finally {
      setLoading(false);
    }
  };

  if (success && result) {
    return (
      <div className="max-w-lg mx-auto animate-fade-in">
        <Card>
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiCheck className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Deposit Successful!</h2>
            <p className="text-gray-600 mb-6">Your deposit has been processed.</p>
            
            <div className="bg-gray-50 rounded-xl p-6 mb-6 text-left">
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount Deposited</span>
                  <span className="font-semibold text-green-600">
                    +{formatCurrency(result.transaction.amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Reference</span>
                  <span className="font-mono text-xs text-gray-800">
                    {result.transaction.referenceNumber}
                  </span>
                </div>
                <div className="border-t pt-4 flex justify-between">
                  <span className="text-gray-600">New Balance</span>
                  <span className="font-bold text-primary-600">
                    {formatCurrency(result.newBalance)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setSuccess(false);
                  setResult(null);
                  setAmount('');
                  setDescription('');
                }}
              >
                New Deposit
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
        <h1 className="text-2xl font-bold text-gray-800">Deposit Funds</h1>
        <p className="text-gray-600">Add money to your account</p>
      </div>

      {/* Balance Info */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl p-4 mb-6">
        <p className="text-green-200 text-sm">Current Balance</p>
        <p className="text-2xl font-bold">{formatCurrency(user?.balance || 0)}</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <Input
            label="Amount (₹)"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount to deposit"
            min="1"
            step="0.01"
            required
          />

          {/* Quick Amount Buttons */}
          <div className="mb-4">
            <label className="label">Quick Select</label>
            <div className="grid grid-cols-3 gap-2">
              {quickAmounts.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmount(amt.toString())}
                  className={`py-2 px-4 rounded-lg border transition-colors ${
                    amount === amt.toString()
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  ₹{amt.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Description (Optional)"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a note"
          />

          <Button
            type="submit"
            variant="success"
            size="lg"
            className="w-full mt-4"
            loading={loading}
          >
            <FiDownload className="mr-2" />
            Deposit {amount && formatCurrency(parseFloat(amount))}
          </Button>
        </form>
      </Card>

      <div className="mt-6 p-4 bg-yellow-50 rounded-xl">
        <h3 className="font-semibold text-yellow-800 mb-2">ℹ️ Demo Mode</h3>
        <p className="text-sm text-yellow-700">
          This is a demo feature. In a real banking app, deposits would be processed through
          actual banking integrations.
        </p>
      </div>
    </div>
  );
};

export default Deposit;
