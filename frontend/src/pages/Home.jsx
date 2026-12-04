/**
 * Home Page - Landing page for unauthenticated users
 */

import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import {
  FiShield,
  FiTrendingUp,
  FiCreditCard,
  FiSmartphone,
  FiLock,
  FiUsers,
  FiCheck,
  FiArrowRight
} from 'react-icons/fi';

const features = [
  {
    icon: FiShield,
    title: 'Bank-Grade Security',
    description: 'Your money is protected with state-of-the-art encryption and fraud detection systems.'
  },
  {
    icon: FiTrendingUp,
    title: 'Smart Analytics',
    description: 'Track your spending patterns and get insights to manage your finances better.'
  },
  {
    icon: FiCreditCard,
    title: 'Easy Loans',
    description: 'Apply for personal, education, or home loans with competitive interest rates.'
  },
  {
    icon: FiSmartphone,
    title: 'Instant Transfers',
    description: 'Send money to anyone, anywhere with just a few taps. Fast and secure.'
  }
];

const stats = [
  { value: '50K+', label: 'Active Users' },
  { value: '₹100Cr+', label: 'Transactions' },
  { value: '99.9%', label: 'Uptime' },
  { value: '4.8★', label: 'User Rating' }
];

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary-400 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in">
              <h1 className="text-4xl lg:text-6xl font-bold leading-tight mb-6">
                Banking Made
                <span className="block text-primary-200">Simple & Smart</span>
              </h1>
              <p className="text-lg lg:text-xl text-primary-100 mb-8 max-w-lg">
                Experience the future of banking with SmartBank. Manage your finances, transfer money,
                and track expenses all in one place.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                {isAuthenticated ? (
                  <Link to="/dashboard" className="btn bg-white text-primary-600 hover:bg-primary-50 px-8 py-3 text-lg">
                    Go to Dashboard
                    <FiArrowRight className="inline ml-2" />
                  </Link>
                ) : (
                  <>
                    <Link to="/register" className="btn bg-white text-primary-600 hover:bg-primary-50 px-8 py-3 text-lg">
                      Get Started Free
                      <FiArrowRight className="inline ml-2" />
                    </Link>
                    <Link to="/login" className="btn border-2 border-white text-white hover:bg-white/10 px-8 py-3 text-lg">
                      Sign In
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Hero Image/Card */}
            <div className="hidden lg:block animate-slide-up">
              <div className="relative">
                <div className="absolute -top-4 -left-4 w-72 h-44 bg-primary-500/30 rounded-2xl transform rotate-6"></div>
                <div className="relative bg-white rounded-2xl shadow-2xl p-6 text-gray-800">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-sm text-gray-500">Total Balance</p>
                      <p className="text-3xl font-bold">₹1,25,430.00</p>
                    </div>
                    <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center">
                      <span className="text-white font-bold text-xl">S</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-green-50 rounded-lg p-3">
                      <p className="text-xs text-green-600">Income</p>
                      <p className="text-lg font-semibold text-green-700">+₹45,000</p>
                    </div>
                    <div className="bg-red-50 rounded-lg p-3">
                      <p className="text-xs text-red-600">Expenses</p>
                      <p className="text-lg font-semibold text-red-700">-₹18,500</p>
                    </div>
                  </div>
                  <div className="border-t pt-4">
                    <p className="text-xs text-gray-500 mb-2">Recent Activity</p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Netflix Subscription</span>
                        <span className="text-red-600">-₹499</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Salary Credit</span>
                        <span className="text-green-600">+₹45,000</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white py-12 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <p className="text-3xl lg:text-4xl font-bold text-primary-600">{stat.value}</p>
                <p className="text-gray-600 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-4">
              Everything You Need to Manage Your Money
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              SmartBank provides all the tools you need to take control of your financial life.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-6 shadow-card hover:shadow-card-hover transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="w-14 h-14 bg-primary-100 rounded-xl flex items-center justify-center mb-4">
                  <feature.icon className="w-7 h-7 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-6">
                Why Choose SmartBank?
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                We're not just another banking app. We're your financial partner committed to
                helping you achieve your money goals.
              </p>

              <div className="space-y-4">
                {[
                  'Zero maintenance fees on savings accounts',
                  'Real-time fraud detection and alerts',
                  'Instant money transfers 24/7',
                  'Easy loan applications with quick approval',
                  'Detailed spending analytics and insights',
                  'Dedicated 24/7 customer support'
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <FiCheck className="w-4 h-4 text-green-600" />
                    </div>
                    <span className="text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-primary-50 rounded-2xl p-6">
                <FiLock className="w-10 h-10 text-primary-600 mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Secure</h3>
                <p className="text-gray-600 text-sm">256-bit encryption keeps your data safe</p>
              </div>
              <div className="bg-green-50 rounded-2xl p-6 mt-8">
                <FiTrendingUp className="w-10 h-10 text-green-600 mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Growing</h3>
                <p className="text-gray-600 text-sm">Earn competitive interest on savings</p>
              </div>
              <div className="bg-purple-50 rounded-2xl p-6">
                <FiSmartphone className="w-10 h-10 text-purple-600 mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Mobile</h3>
                <p className="text-gray-600 text-sm">Bank from anywhere, anytime</p>
              </div>
              <div className="bg-orange-50 rounded-2xl p-6 mt-8">
                <FiUsers className="w-10 h-10 text-orange-600 mb-4" />
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Support</h3>
                <p className="text-gray-600 text-sm">24/7 dedicated customer service</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Ready to Start Banking Smarter?
          </h2>
          <p className="text-lg text-primary-100 mb-8">
            Join thousands of satisfied customers who trust SmartBank for their financial needs.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-white text-primary-600 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-primary-50 transition-colors shadow-lg"
          >
            Open Your Free Account
            <FiArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
