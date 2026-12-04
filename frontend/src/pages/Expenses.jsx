/**
 * Expenses Page - Expense tracking with charts
 */

import { useState, useEffect } from 'react';
import { transactionService } from '../services/transactionService';
import { FiPieChart, FiBarChart2, FiCalendar } from 'react-icons/fi';
import Card from '../components/common/Card';
import StatCard from '../components/common/StatCard';
import { ExpenseDoughnut, MonthlyTrendBar } from '../components/dashboard/ExpenseChart';
import { formatCurrency, categoryIcons } from '../utils/helpers';
import toast from 'react-hot-toast';

const Expenses = () => {
  const [loading, setLoading] = useState(true);
  const [expenseData, setExpenseData] = useState({
    expenseSummary: [],
    totalExpenses: 0,
    monthlyTrend: []
  });
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchExpenseData();
  }, [selectedMonth, selectedYear]);

  const fetchExpenseData = async () => {
    try {
      setLoading(true);
      const response = await transactionService.getExpenseSummary({
        month: selectedMonth,
        year: selectedYear
      });
      setExpenseData(response.data);
    } catch (error) {
      console.error('Fetch expense data error:', error);
      toast.error('Failed to load expense data');
    } finally {
      setLoading(false);
    }
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Expense Tracker</h1>
          <p className="text-gray-600">Analyze your spending patterns</p>
        </div>
        <div className="flex gap-3">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="input w-auto"
          >
            {months.map((month, index) => (
              <option key={month} value={index + 1}>{month}</option>
            ))}
          </select>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="input w-auto"
          >
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Total Expenses"
          value={formatCurrency(expenseData.totalExpenses)}
          subtitle={`${months[selectedMonth - 1]} ${selectedYear}`}
          icon={FiPieChart}
          iconBg="bg-red-100"
          iconColor="text-red-600"
        />
        <StatCard
          title="Categories"
          value={expenseData.expenseSummary.length}
          subtitle="Active categories"
          icon={FiBarChart2}
          iconBg="bg-purple-100"
          iconColor="text-purple-600"
        />
        <StatCard
          title="Avg per Category"
          value={formatCurrency(
            expenseData.expenseSummary.length > 0
              ? expenseData.totalExpenses / expenseData.expenseSummary.length
              : 0
          )}
          subtitle="This month"
          icon={FiCalendar}
          iconBg="bg-blue-100"
          iconColor="text-blue-600"
        />
      </div>

      {loading ? (
        <Card>
          <div className="flex justify-center py-12">
            <div className="w-10 h-10 border-4 border-primary-200 rounded-full animate-spin border-t-primary-600"></div>
          </div>
        </Card>
      ) : expenseData.expenseSummary.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <FiPieChart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-800 mb-2">No expenses recorded</h3>
            <p className="text-gray-600">
              Your expense data for {months[selectedMonth - 1]} {selectedYear} will appear here
            </p>
          </div>
        </Card>
      ) : (
        <>
          {/* Charts */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card title="Expenses by Category">
              <ExpenseDoughnut data={expenseData.expenseSummary} />
            </Card>
            <Card title="Monthly Trend">
              {expenseData.monthlyTrend.length > 0 ? (
                <MonthlyTrendBar data={expenseData.monthlyTrend} />
              ) : (
                <div className="h-64 flex items-center justify-center text-gray-500">
                  Not enough data for trend analysis
                </div>
              )}
            </Card>
          </div>

          {/* Category Breakdown */}
          <Card title="Category Breakdown">
            <div className="space-y-4">
              {expenseData.expenseSummary.map((category, index) => {
                const percentage = (category.total / expenseData.totalExpenses) * 100;
                return (
                  <div key={category._id || index} className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-xl">
                      {categoryIcons[category._id] || '📋'}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-gray-800 capitalize">{category._id}</span>
                        <span className="font-semibold text-gray-800">
                          {formatCurrency(category.total)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary-500 rounded-full transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-500 w-12 text-right">
                          {percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </>
      )}
    </div>
  );
};

export default Expenses;
