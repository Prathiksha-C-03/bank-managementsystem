/**
 * Admin Users Page - User management
 */

import { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { FiUsers, FiSearch, FiLock, FiUnlock, FiShield } from 'react-icons/fi';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { formatCurrency, formatDate, getInitials, getAvatarColor } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await adminService.getAllUsers();
      setUsers(response.data || []);
    } catch (error) {
      console.error('Fetch users error:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBlock = async (userId, isBlocked) => {
    try {
      await adminService.toggleBlockUser(userId);
      toast.success(isBlocked ? 'User unblocked successfully' : 'User blocked successfully');
      fetchUsers();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const filteredUsers = users.filter(user => {
    const searchLower = searchTerm.toLowerCase();
    return (
      user.firstName?.toLowerCase().includes(searchLower) ||
      user.lastName?.toLowerCase().includes(searchLower) ||
      user.email?.toLowerCase().includes(searchLower) ||
      user.accountNumber?.includes(searchTerm)
    );
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
          <p className="text-gray-600">Manage all registered users</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-blue-50 rounded-xl p-4">
          <p className="text-blue-600 text-sm">Total Users</p>
          <p className="text-2xl font-bold text-blue-700">{users.length}</p>
        </div>
        <div className="bg-green-50 rounded-xl p-4">
          <p className="text-green-600 text-sm">Active Users</p>
          <p className="text-2xl font-bold text-green-700">
            {users.filter(u => !u.isBlocked).length}
          </p>
        </div>
        <div className="bg-red-50 rounded-xl p-4">
          <p className="text-red-600 text-sm">Blocked Users</p>
          <p className="text-2xl font-bold text-red-700">
            {users.filter(u => u.isBlocked).length}
          </p>
        </div>
      </div>

      {/* Users Table */}
      <Card>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-10 h-10 border-4 border-primary-200 rounded-full animate-spin border-t-primary-600"></div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-12">
            <FiUsers className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-800 mb-2">No users found</h3>
            <p className="text-gray-600">Try adjusting your search criteria</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium text-gray-600">User</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Account</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Balance</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Role</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user._id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 ${getAvatarColor(user.firstName)} rounded-full flex items-center justify-center`}>
                          <span className="text-white font-medium">
                            {getInitials(user.firstName, user.lastName)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-mono text-sm">{user.accountNumber}</p>
                      <p className="text-xs text-gray-500 capitalize">{user.accountType}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold">{formatCurrency(user.balance)}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`badge ${
                        user.role === 'admin' 
                          ? 'bg-purple-100 text-purple-700' 
                          : 'bg-gray-100 text-gray-700'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`badge ${
                        user.isBlocked 
                          ? 'bg-red-100 text-red-700' 
                          : 'bg-green-100 text-green-700'
                      }`}>
                        {user.isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setSelectedUser(user);
                            setShowDetailsModal(true);
                          }}
                        >
                          View
                        </Button>
                        {user.role !== 'admin' && (
                          <Button
                            variant={user.isBlocked ? 'success' : 'danger'}
                            size="sm"
                            onClick={() => handleToggleBlock(user._id, user.isBlocked)}
                          >
                            {user.isBlocked ? <FiUnlock /> : <FiLock />}
                          </Button>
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

      {/* User Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedUser(null);
        }}
        title="User Details"
        size="md"
      >
        {selectedUser && (
          <div className="space-y-6">
            {/* User Header */}
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 ${getAvatarColor(selectedUser.firstName)} rounded-full flex items-center justify-center`}>
                <span className="text-2xl text-white font-bold">
                  {getInitials(selectedUser.firstName, selectedUser.lastName)}
                </span>
              </div>
              <div>
                <h3 className="text-xl font-semibold">
                  {selectedUser.firstName} {selectedUser.lastName}
                </h3>
                <p className="text-gray-500">{selectedUser.email}</p>
                <div className="flex gap-2 mt-2">
                  <span className={`badge ${
                    selectedUser.role === 'admin' 
                      ? 'bg-purple-100 text-purple-700' 
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {selectedUser.role}
                  </span>
                  <span className={`badge ${
                    selectedUser.isBlocked 
                      ? 'bg-red-100 text-red-700' 
                      : 'bg-green-100 text-green-700'
                  }`}>
                    {selectedUser.isBlocked ? 'Blocked' : 'Active'}
                  </span>
                </div>
              </div>
            </div>

            {/* Account Info */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Account Number</span>
                <span className="font-mono">{selectedUser.accountNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Account Type</span>
                <span className="capitalize">{selectedUser.accountType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Balance</span>
                <span className="font-semibold text-primary-600">
                  {formatCurrency(selectedUser.balance)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Phone</span>
                <span>{selectedUser.phone || 'Not provided'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Member Since</span>
                <span>{formatDate(selectedUser.createdAt)}</span>
              </div>
            </div>

            {/* Actions */}
            {selectedUser.role !== 'admin' && (
              <div className="flex gap-3">
                <Button
                  variant={selectedUser.isBlocked ? 'success' : 'danger'}
                  className="flex-1"
                  onClick={() => {
                    handleToggleBlock(selectedUser._id, selectedUser.isBlocked);
                    setShowDetailsModal(false);
                    setSelectedUser(null);
                  }}
                >
                  {selectedUser.isBlocked ? (
                    <>
                      <FiUnlock className="mr-2" /> Unblock User
                    </>
                  ) : (
                    <>
                      <FiLock className="mr-2" /> Block User
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminUsers;
