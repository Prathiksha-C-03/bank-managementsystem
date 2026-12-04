/**
 * Demo Data Seeder
 * Run this script to create demo users for testing
 * 
 * Usage: node src/utils/seedDemoData.js
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dns = require('dns');
require('dotenv').config();

// Set Google DNS for MongoDB Atlas SRV resolution
dns.setServers(['8.8.8.8', '8.8.4.4']);

// User Schema (inline to avoid import issues)
const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: { type: String, unique: true },
  password: String,
  phone: String,
  accountNumber: { type: String, unique: true },
  balance: { type: Number, default: 0 },
  role: { type: String, default: 'user' },
  isBlocked: { type: Boolean, default: false },
  isVerified: { type: Boolean, default: true },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

// Demo Users Data
const demoUsers = [
  {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@demo.com',
    password: 'Demo@123',
    phone: '9876543210',
    accountNumber: 'SB1000000001',
    balance: 50000,
    role: 'user',
    address: {
      street: '123 Main Street',
      city: 'Mumbai',
      state: 'Maharashtra',
      zipCode: '400001',
      country: 'India'
    }
  },
  {
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane@demo.com',
    password: 'Demo@123',
    phone: '9876543211',
    accountNumber: 'SB1000000002',
    balance: 75000,
    role: 'user',
    address: {
      street: '456 Park Avenue',
      city: 'Delhi',
      state: 'Delhi',
      zipCode: '110001',
      country: 'India'
    }
  },
  {
    firstName: 'Bob',
    lastName: 'Johnson',
    email: 'bob@demo.com',
    password: 'Demo@123',
    phone: '9876543212',
    accountNumber: 'SB1000000003',
    balance: 25000,
    role: 'user',
    address: {
      street: '789 Lake View',
      city: 'Bangalore',
      state: 'Karnataka',
      zipCode: '560001',
      country: 'India'
    }
  },
  {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@smartbank.com',
    password: 'Admin@123',
    phone: '9876543200',
    accountNumber: 'SB0000000001',
    balance: 1000000,
    role: 'admin',
    address: {
      street: 'SmartBank HQ',
      city: 'Mumbai',
      state: 'Maharashtra',
      zipCode: '400001',
      country: 'India'
    }
  }
];

const seedDatabase = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    console.log('\n📦 Seeding demo users...\n');

    for (const userData of demoUsers) {
      // Check if user already exists
      const existingUser = await User.findOne({ email: userData.email });
      
      if (existingUser) {
        console.log(`⏭️  User ${userData.email} already exists, skipping...`);
        continue;
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(userData.password, salt);

      // Create user
      const user = await User.create({
        ...userData,
        password: hashedPassword
      });

      console.log(`✅ Created: ${user.firstName} ${user.lastName}`);
      console.log(`   📧 Email: ${user.email}`);
      console.log(`   🔑 Password: ${userData.password}`);
      console.log(`   💳 Account: ${user.accountNumber}`);
      console.log(`   💰 Balance: ₹${user.balance.toLocaleString()}`);
      console.log('');
    }

    console.log('═══════════════════════════════════════════════════════════');
    console.log('                    DEMO ACCOUNTS READY!                    ');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('');
    console.log('🔐 LOGIN CREDENTIALS:');
    console.log('');
    console.log('   Regular Users:');
    console.log('   ─────────────────────────────────────────────────────────');
    console.log('   │ Email              │ Password   │ Account Number    │');
    console.log('   ─────────────────────────────────────────────────────────');
    console.log('   │ john@demo.com      │ Demo@123   │ SB1000000001      │');
    console.log('   │ jane@demo.com      │ Demo@123   │ SB1000000002      │');
    console.log('   │ bob@demo.com       │ Demo@123   │ SB1000000003      │');
    console.log('   ─────────────────────────────────────────────────────────');
    console.log('');
    console.log('   Admin User:');
    console.log('   ─────────────────────────────────────────────────────────');
    console.log('   │ admin@smartbank.com │ Admin@123 │ SB0000000001      │');
    console.log('   ─────────────────────────────────────────────────────────');
    console.log('');
    console.log('💡 TIP: To transfer money from John to Jane:');
    console.log('   1. Login as john@demo.com');
    console.log('   2. Go to Transfer');
    console.log('   3. Enter receiver account: SB1000000002');
    console.log('   4. Enter amount and send!');
    console.log('');
    console.log('═══════════════════════════════════════════════════════════');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
