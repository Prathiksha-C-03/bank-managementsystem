/**
 * Navbar Component - Main navigation bar
 */

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { FiHome, FiLogOut, FiUser, FiMenu, FiX, FiShield } from 'react-icons/fi';
import { useState } from 'react';
import LanguageSwitcher from '../common/LanguageSwitcher';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">S</span>
              </div>
              <span className="text-xl font-bold text-gradient hidden sm:block">{t('common.appName')}</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {user ? (
              <>
                <Link to="/dashboard" className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors">
                  <FiHome className="w-5 h-5" />
                  <span>{t('sidebar.dashboard')}</span>
                </Link>
                
                {isAdmin && (
                  <Link to="/admin" className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors">
                    <FiShield className="w-5 h-5" />
                    <span>{t('sidebar.admin')}</span>
                  </Link>
                )}

                {/* Language Switcher */}
                <LanguageSwitcher variant="compact" />

                <div className="flex items-center gap-4 pl-4 border-l border-gray-200">
                  <Link to="/profile" className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors">
                    <div className="w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center font-medium">
                      {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                    </div>
                    <span className="font-medium">{user.firstName}</span>
                  </Link>
                  
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-gray-500 hover:text-red-600 transition-colors"
                    title={t('navbar.logout')}
                  >
                    <FiLogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Language Switcher for guests */}
                <LanguageSwitcher variant="compact" />
                
                <Link to="/login" className="text-gray-600 hover:text-primary-600 font-medium">
                  {t('auth.login')}
                </Link>
                <Link to="/register" className="btn btn-primary">
                  {t('auth.signUp')}
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-600 hover:text-primary-600"
            >
              {isMenuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 animate-fade-in">
          <div className="px-4 py-4 space-y-3">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="block px-4 py-2 rounded-lg text-gray-600 hover:bg-primary-50 hover:text-primary-600"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Dashboard
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="block px-4 py-2 rounded-lg text-gray-600 hover:bg-primary-50 hover:text-primary-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Admin Panel
                  </Link>
                )}
                <Link
                  to="/profile"
                  className="block px-4 py-2 rounded-lg text-gray-600 hover:bg-primary-50 hover:text-primary-600"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Profile
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 rounded-lg text-red-600 hover:bg-red-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block px-4 py-2 rounded-lg text-gray-600 hover:bg-primary-50"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="block px-4 py-2 rounded-lg bg-primary-600 text-white text-center"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
