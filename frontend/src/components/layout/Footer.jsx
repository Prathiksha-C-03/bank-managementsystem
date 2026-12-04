/**
 * Footer Component
 */

import { Link } from 'react-router-dom';
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">S</span>
              </div>
              <span className="text-xl font-bold text-white">SmartBank</span>
            </div>
            <p className="text-gray-400 mb-4 max-w-md">
              Your trusted digital banking partner. Experience seamless banking with cutting-edge security and user-friendly features.
            </p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm">
                <FiMail className="w-4 h-4" />
                <span>support@smartbank.com</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/dashboard" className="hover:text-primary-400 transition-colors">Dashboard</Link>
              </li>
              <li>
                <Link to="/transfer" className="hover:text-primary-400 transition-colors">Transfer Money</Link>
              </li>
              <li>
                <Link to="/loans" className="hover:text-primary-400 transition-colors">Apply for Loan</Link>
              </li>
              <li>
                <Link to="/expenses" className="hover:text-primary-400 transition-colors">Track Expenses</Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2">
                <FiPhone className="w-4 h-4" />
                <span>1800-123-4567</span>
              </li>
              <li className="flex items-center gap-2">
                <FiMail className="w-4 h-4" />
                <span>help@smartbank.com</span>
              </li>
              <li className="flex items-start gap-2">
                <FiMapPin className="w-4 h-4 mt-1" />
                <span>123 Banking Street, Mumbai, India</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} SmartBank. All rights reserved.</p>
          <p className="mt-2">
            <Link to="#" className="hover:text-primary-400">Privacy Policy</Link>
            {' • '}
            <Link to="#" className="hover:text-primary-400">Terms of Service</Link>
            {' • '}
            <Link to="#" className="hover:text-primary-400">Security</Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
