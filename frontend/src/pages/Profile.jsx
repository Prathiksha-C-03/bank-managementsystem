/**
 * Profile Page - User profile management
 */

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { FiUser, FiMail, FiPhone, FiLock, FiSave, FiShield } from 'react-icons/fi';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { formatDate, getInitials, getAvatarColor } from '../utils/helpers';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  
  // Profile form state
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || ''
  });
  const [profileLoading, setProfileLoading] = useState(false);

  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      const response = await authService.updateProfile(profileForm);
      updateUser(response.data.user);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setPasswordLoading(true);
    try {
      await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      toast.success('Password changed successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: FiUser },
    { id: 'security', label: 'Security', icon: FiShield }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Profile Settings</h1>
        <p className="text-gray-600">Manage your account settings and preferences</p>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <Card>
            <div className="text-center">
              <div className={`w-24 h-24 ${getAvatarColor(user?.firstName)} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <span className="text-3xl font-bold text-white">
                  {getInitials(user?.firstName, user?.lastName)}
                </span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800">
                {user?.firstName} {user?.lastName}
              </h3>
              <p className="text-gray-500 text-sm">{user?.email}</p>
              <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
                <FiShield className="w-4 h-4" />
                {user?.role === 'admin' ? 'Administrator' : 'User'}
              </div>
            </div>

            <div className="mt-6 pt-6 border-t space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Account Number</span>
                <span className="font-mono text-gray-800">{user?.accountNumber}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Account Type</span>
                <span className="capitalize text-gray-800">{user?.accountType}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Member Since</span>
                <span className="text-gray-800">{formatDate(user?.createdAt)}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Settings Panel */}
        <div className="lg:col-span-3">
          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <Card title="Personal Information" subtitle="Update your personal details">
              <form onSubmit={handleProfileUpdate}>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="First Name"
                    type="text"
                    value={profileForm.firstName}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, firstName: e.target.value }))}
                    icon={FiUser}
                  />
                  <Input
                    label="Last Name"
                    type="text"
                    value={profileForm.lastName}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, lastName: e.target.value }))}
                    icon={FiUser}
                  />
                </div>

                <Input
                  label="Email Address"
                  type="email"
                  value={user?.email || ''}
                  disabled
                  icon={FiMail}
                  className="bg-gray-50"
                />
                <p className="text-xs text-gray-500 -mt-3 mb-4">Email cannot be changed</p>

                <Input
                  label="Phone Number"
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                  icon={FiPhone}
                />

                <div className="flex justify-end mt-6">
                  <Button type="submit" variant="primary" loading={profileLoading}>
                    <FiSave className="mr-2" />
                    Save Changes
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <Card title="Change Password" subtitle="Keep your account secure by updating your password">
              <form onSubmit={handlePasswordChange}>
                <Input
                  label="Current Password"
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                  icon={FiLock}
                  required
                />

                <Input
                  label="New Password"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                  icon={FiLock}
                  required
                />

                <Input
                  label="Confirm New Password"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  icon={FiLock}
                  required
                />

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                  <h4 className="font-medium text-yellow-800 mb-2">Password Requirements</h4>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• At least 6 characters long</li>
                    <li>• Must contain at least one number</li>
                    <li>• Cannot be your previous password</li>
                  </ul>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" variant="primary" loading={passwordLoading}>
                    <FiLock className="mr-2" />
                    Update Password
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
