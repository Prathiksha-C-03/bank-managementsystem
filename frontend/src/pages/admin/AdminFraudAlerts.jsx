/**
 * Admin Fraud Alerts Page - Fraud detection and monitoring
 */

import { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { FiAlertTriangle, FiCheck, FiX, FiEye, FiShield } from 'react-icons/fi';
import Card from '../../components/common/Card';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { formatCurrency, formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AdminFraudAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchAlerts();
  }, [statusFilter, severityFilter]);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (severityFilter) params.severity = severityFilter;
      const response = await adminService.getFraudAlerts(params);
      setAlerts(response.data || []);
    } catch (error) {
      console.error('Fetch alerts error:', error);
      toast.error('Failed to load fraud alerts');
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (alertId, action) => {
    setActionLoading(true);
    try {
      await adminService.resolveFraudAlert(alertId, action);
      toast.success(`Alert ${action === 'dismiss' ? 'dismissed' : 'resolved'}`);
      fetchAlerts();
      setShowDetailsModal(false);
      setSelectedAlert(null);
    } catch (error) {
      toast.error('Failed to resolve alert');
    } finally {
      setActionLoading(false);
    }
  };

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'investigating', label: 'Investigating' },
    { value: 'resolved', label: 'Resolved' },
    { value: 'dismissed', label: 'Dismissed' }
  ];

  const severityOptions = [
    { value: '', label: 'All Severity' },
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' }
  ];

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high':
        return 'bg-red-100 text-red-700';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700';
      case 'low':
        return 'bg-blue-100 text-blue-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'investigating':
        return 'bg-blue-100 text-blue-700';
      case 'resolved':
        return 'bg-green-100 text-green-700';
      case 'dismissed':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const pendingCount = alerts.filter(a => a.status === 'pending').length;
  const highSeverityCount = alerts.filter(a => a.severity === 'high' && a.status === 'pending').length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Fraud Alerts</h1>
          <p className="text-gray-600">Monitor and investigate suspicious activities</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-red-50 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <FiAlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-red-600 text-sm">High Priority</p>
              <p className="text-2xl font-bold text-red-700">{highSeverityCount}</p>
            </div>
          </div>
        </div>
        <div className="bg-yellow-50 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <FiAlertTriangle className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-yellow-600 text-sm">Pending Review</p>
              <p className="text-2xl font-bold text-yellow-700">{pendingCount}</p>
            </div>
          </div>
        </div>
        <div className="bg-blue-50 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FiShield className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-blue-600 text-sm">Investigating</p>
              <p className="text-2xl font-bold text-blue-700">
                {alerts.filter(a => a.status === 'investigating').length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-green-50 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <FiCheck className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-green-600 text-sm">Resolved</p>
              <p className="text-2xl font-bold text-green-700">
                {alerts.filter(a => a.status === 'resolved').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[150px]">
            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={statusOptions}
            />
          </div>
          <div className="flex-1 min-w-[150px]">
            <Select
              label="Severity"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              options={severityOptions}
            />
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setStatusFilter('');
              setSeverityFilter('');
            }}
          >
            Clear Filters
          </Button>
        </div>
      </Card>

      {/* Alerts List */}
      <Card>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-10 h-10 border-4 border-primary-200 rounded-full animate-spin border-t-primary-600"></div>
          </div>
        ) : alerts.length === 0 ? (
          <div className="text-center py-12">
            <FiShield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-800 mb-2">No fraud alerts</h3>
            <p className="text-gray-600">The system is secure. No suspicious activities detected.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {alerts.map((alert) => (
              <div
                key={alert._id}
                className={`border rounded-xl p-4 hover:shadow-md transition-shadow ${
                  alert.severity === 'high' && alert.status === 'pending'
                    ? 'border-red-300 bg-red-50'
                    : 'border-gray-200'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      alert.severity === 'high' ? 'bg-red-100' :
                      alert.severity === 'medium' ? 'bg-yellow-100' : 'bg-blue-100'
                    }`}>
                      <FiAlertTriangle className={`w-6 h-6 ${
                        alert.severity === 'high' ? 'text-red-600' :
                        alert.severity === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                      }`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">{alert.type}</h3>
                      <p className="text-sm text-gray-600 mt-1">{alert.description}</p>
                      <p className="text-xs text-gray-400 mt-2">
                        {formatDate(alert.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`badge ${getSeverityColor(alert.severity)}`}>
                      {alert.severity}
                    </span>
                    <span className={`badge ${getStatusColor(alert.status)}`}>
                      {alert.status}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSelectedAlert(alert);
                        setShowDetailsModal(true);
                      }}
                    >
                      <FiEye />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Alert Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedAlert(null);
        }}
        title="Fraud Alert Details"
        size="md"
      >
        {selectedAlert && (
          <div className="space-y-6">
            {/* Alert Info */}
            <div className={`rounded-xl p-4 ${
              selectedAlert.severity === 'high' ? 'bg-red-50' :
              selectedAlert.severity === 'medium' ? 'bg-yellow-50' : 'bg-blue-50'
            }`}>
              <div className="flex items-center gap-3 mb-3">
                <FiAlertTriangle className={`w-6 h-6 ${
                  selectedAlert.severity === 'high' ? 'text-red-600' :
                  selectedAlert.severity === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                }`} />
                <div>
                  <h3 className="font-semibold text-gray-800">{selectedAlert.type}</h3>
                  <div className="flex gap-2 mt-1">
                    <span className={`badge ${getSeverityColor(selectedAlert.severity)}`}>
                      {selectedAlert.severity} severity
                    </span>
                    <span className={`badge ${getStatusColor(selectedAlert.status)}`}>
                      {selectedAlert.status}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-gray-600">{selectedAlert.description}</p>
            </div>

            {/* Transaction Info */}
            {selectedAlert.transaction && (
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-medium text-gray-800 mb-3">Related Transaction</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Reference</span>
                    <span className="font-mono">{selectedAlert.transaction.referenceNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Amount</span>
                    <span className="font-semibold text-primary-600">
                      {formatCurrency(selectedAlert.transaction.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Type</span>
                    <span className="capitalize">{selectedAlert.transaction.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Date</span>
                    <span>{formatDate(selectedAlert.transaction.createdAt)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* User Info */}
            {selectedAlert.user && (
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="font-medium text-gray-800 mb-3">User Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Name</span>
                    <span>{selectedAlert.user.firstName} {selectedAlert.user.lastName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Email</span>
                    <span>{selectedAlert.user.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Account</span>
                    <span className="font-mono">{selectedAlert.user.accountNumber}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Timestamps */}
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="font-medium text-gray-800 mb-3">Timeline</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Detected</span>
                  <span>{formatDate(selectedAlert.createdAt)}</span>
                </div>
                {selectedAlert.resolvedAt && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Resolved</span>
                    <span>{formatDate(selectedAlert.resolvedAt)}</span>
                  </div>
                )}
                {selectedAlert.resolvedBy && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Resolved By</span>
                    <span>{selectedAlert.resolvedBy.firstName} {selectedAlert.resolvedBy.lastName}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            {(selectedAlert.status === 'pending' || selectedAlert.status === 'investigating') && (
              <div className="flex gap-3">
                <Button
                  variant="success"
                  className="flex-1"
                  onClick={() => handleResolve(selectedAlert._id, 'resolve')}
                  loading={actionLoading}
                >
                  <FiCheck className="mr-2" /> Mark Resolved
                </Button>
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => handleResolve(selectedAlert._id, 'dismiss')}
                  loading={actionLoading}
                >
                  <FiX className="mr-2" /> Dismiss
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminFraudAlerts;
