# 🏦 SecureBank - Full Stack Banking Application

A complete college-level Banking Website built with **MongoDB**, **Express.js**, **React (Vite)**, and **Node.js** (MERN Stack). Features JWT authentication, fund transfers with MongoDB transactions, expense tracking with charts, loan management with EMI calculation, admin dashboard, and basic fraud detection.

![Banking App](https://img.shields.io/badge/MERN-Stack-green) ![License](https://img.shields.io/badge/License-MIT-blue) ![Status](https://img.shields.io/badge/Status-Production%20Ready-success)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Installation & Setup](#-installation--setup)
- [Environment Variables](#-environment-variables)
- [Running the Application](#-running-the-application)
- [API Documentation](#-api-documentation)
- [User Roles](#-user-roles)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### 🔐 1. Authentication System
- User registration with email verification
- Secure login with JWT tokens (7-day expiration)
- Password hashing with bcrypt (10 salt rounds)
- Role-based access control (User/Admin)
- Protected routes and middleware

### 📊 2. User Dashboard
- Real-time balance display
- Recent transactions overview
- Quick action buttons
- Account statistics and insights
- Beautiful, responsive UI

### 💸 3. Fund Transfer System
- Transfer to any account by account number
- MongoDB transactions for atomicity (ACID compliance)
- Real-time balance updates
- Transaction reference numbers
- Category-based transfers

### 📜 4. Transaction History
- Complete transaction log with filtering
- Pagination support
- Search by reference number
- Filter by type, status, date range
- Export capability ready

### 📈 5. Expense Tracker
- Category-wise expense breakdown
- Interactive charts (Doughnut, Bar, Line)
- Monthly trend analysis
- Visual spending insights
- Budget tracking ready

### 🏠 6. Loan Management System
- Multiple loan types (Personal, Home, Car, Education, Business)
- EMI calculator with real-time calculation
- Loan application workflow
- EMI payment tracking
- Admin approval system

### 👨‍💼 7. Admin Dashboard
- System-wide statistics
- User management (block/unblock)
- All transactions monitoring
- Loan approval/rejection
- Fraud alert management

### 🛡️ 8. Basic Fraud Detection
- High-value transfer detection
- Rapid transaction monitoring
- Suspicious pattern alerts
- Real-time flagging
- Admin review workflow

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js | Runtime environment |
| Express.js | Web framework |
| MongoDB Atlas | Cloud database |
| Mongoose | ODM for MongoDB |
| JWT | Authentication tokens |
| bcryptjs | Password hashing |
| express-validator | Input validation |
| CORS | Cross-origin requests |
| dotenv | Environment variables |

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 | UI library |
| Vite 5 | Build tool & dev server |
| Tailwind CSS 3.4 | Utility-first styling |
| React Router 6 | Client-side routing |
| Axios | HTTP client |
| Chart.js 4 | Data visualization |
| React Hot Toast | Notifications |
| React Icons | Icon library |

---

## 📁 Project Structure

```
bankingApp/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── authController.js     # Auth operations
│   │   │   ├── transactionController.js
│   │   │   ├── loanController.js
│   │   │   └── adminController.js
│   │   ├── middleware/
│   │   │   ├── auth.js               # JWT verification
│   │   │   ├── validation.js         # Input validation
│   │   │   └── errorHandler.js       # Error handling
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Transaction.js
│   │   │   ├── Loan.js
│   │   │   └── FraudAlert.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── transactionRoutes.js
│   │   │   ├── loanRoutes.js
│   │   │   └── adminRoutes.js
│   │   ├── utils/
│   │   │   ├── jwt.js
│   │   │   ├── responseHelper.js
│   │   │   └── fraudDetection.js
│   │   └── server.js                 # Entry point
│   ├── .env                          # Environment variables
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── bank-icon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/               # Reusable UI components
│   │   │   ├── dashboard/            # Dashboard-specific components
│   │   │   └── layout/               # Layout components
│   │   ├── context/
│   │   │   └── AuthContext.jsx       # Auth state management
│   │   ├── pages/
│   │   │   ├── admin/                # Admin pages
│   │   │   └── ...                   # User pages
│   │   ├── services/
│   │   │   ├── api.js                # Axios instance
│   │   │   └── ...                   # API services
│   │   ├── utils/
│   │   │   └── helpers.js            # Utility functions
│   │   ├── App.jsx                   # Main app with routing
│   │   ├── main.jsx                  # Entry point
│   │   └── index.css                 # Global styles
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (v9 or higher) - Comes with Node.js
- **MongoDB Atlas Account** - [Sign up free](https://www.mongodb.com/atlas)
- **Git** - [Download](https://git-scm.com/)

---

## 🚀 Installation & Setup

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd bankingApp
```

### Step 2: Setup Backend

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install
```

### Step 3: Setup Frontend

```bash
# Navigate to frontend folder
cd ../frontend

# Install dependencies
npm install
```

### Step 4: Configure MongoDB Atlas

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster (free tier available)
3. Create a database user with password
4. Get your connection string from:
   - Click "Connect" → "Connect your application"
   - Copy the connection string
5. Replace `<password>` and `<dbname>` in the connection string

---

## ⚙️ Environment Variables

### Backend (.env)

Create a `.env` file in the `backend` folder:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Connection
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.xxxxx.mongodb.net/securebank?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_min_32_characters_long
JWT_EXPIRES_IN=7d

# Fraud Detection Thresholds
HIGH_VALUE_THRESHOLD=50000
RAPID_TRANSACTION_LIMIT=5
RAPID_TRANSACTION_WINDOW=60
```

#### Environment Variables Explained:

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment mode | `development` / `production` |
| `MONGODB_URI` | MongoDB connection string | See Atlas dashboard |
| `JWT_SECRET` | Secret key for JWT signing | Random 32+ character string |
| `JWT_EXPIRES_IN` | Token expiration time | `7d` (7 days) |
| `HIGH_VALUE_THRESHOLD` | Amount triggering fraud alert | `50000` (₹50,000) |
| `RAPID_TRANSACTION_LIMIT` | Max transactions before alert | `5` |
| `RAPID_TRANSACTION_WINDOW` | Time window in minutes | `60` |

---

## 🏃 Running the Application

### Development Mode

#### Terminal 1: Start Backend Server

```bash
cd backend
npm run dev
```

Backend runs at: `http://localhost:5000`

#### Terminal 2: Start Frontend Development Server

```bash
cd frontend
npm run dev
```

Frontend runs at: `http://localhost:5173`

### Production Mode

#### Build Frontend

```bash
cd frontend
npm run build
```

#### Start Backend in Production

```bash
cd backend
npm start
```

---

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | Login user | No |
| GET | `/auth/profile` | Get user profile | Yes |
| PUT | `/auth/profile` | Update profile | Yes |
| PUT | `/auth/change-password` | Change password | Yes |

### Transaction Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/transactions/transfer` | Transfer funds | Yes |
| POST | `/transactions/deposit` | Deposit funds | Yes |
| GET | `/transactions/history` | Get transaction history | Yes |
| GET | `/transactions/expense-summary` | Get expense summary | Yes |

### Loan Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/loans/apply` | Apply for loan | Yes |
| POST | `/loans/calculate-emi` | Calculate EMI | Yes |
| GET | `/loans/my-loans` | Get user's loans | Yes |
| POST | `/loans/:id/pay-emi` | Pay EMI | Yes |
| PUT | `/loans/:id/approve` | Approve loan | Admin |
| PUT | `/loans/:id/reject` | Reject loan | Admin |

### Admin Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/admin/users` | Get all users | Admin |
| PUT | `/admin/users/:id/toggle-block` | Block/unblock user | Admin |
| GET | `/admin/transactions` | Get all transactions | Admin |
| GET | `/admin/loans` | Get all loans | Admin |
| GET | `/admin/fraud-alerts` | Get fraud alerts | Admin |
| GET | `/admin/dashboard-stats` | Get dashboard stats | Admin |

### Example API Request

```javascript
// Login
const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});

const data = await response.json();
// { success: true, token: 'eyJhbG...', user: {...} }
```

---

## 👤 User Roles

### Regular User
- View dashboard and balance
- Transfer funds to other accounts
- Deposit funds
- View transaction history
- Track expenses
- Apply for loans
- Pay EMIs
- Update profile

### Administrator
All user features plus:
- View system statistics
- Manage all users (block/unblock)
- Monitor all transactions
- Approve/reject loan applications
- Review fraud alerts
- Access admin dashboard

### Creating an Admin User

1. Register a normal user through the app
2. Use MongoDB Compass or Atlas to update the user:

```javascript
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

---

## 🎨 Screenshots

### Landing Page
- Modern hero section
- Feature highlights
- Call-to-action buttons

### User Dashboard
- Account balance card
- Quick action buttons
- Recent transactions
- Statistics overview

### Transfer Page
- Account number input
- Amount validation
- Success confirmation

### Expense Tracker
- Doughnut chart for categories
- Bar chart for monthly trends
- Category breakdown list

### Admin Dashboard
- System-wide statistics
- User management table
- Fraud alert monitoring

---

## 🔒 Security Features

1. **Password Hashing**: bcrypt with 10 salt rounds
2. **JWT Authentication**: Secure token-based auth
3. **Input Validation**: express-validator on all inputs
4. **CORS Protection**: Configured origin restrictions
5. **MongoDB Transactions**: ACID compliance for transfers
6. **Role-based Access**: Middleware-level authorization
7. **Fraud Detection**: Automated suspicious activity alerts

---

## 🧪 Testing the Application

### Test User Credentials

Create a test user through registration:
- Email: `testuser@example.com`
- Password: `Test@123`

### Test Scenarios

1. **Registration & Login**: Create account, verify login
2. **Deposit**: Add funds to account
3. **Transfer**: Send money to another account
4. **Transactions**: View history with filters
5. **Expenses**: Check category breakdown
6. **Loans**: Apply, calculate EMI, pay EMI
7. **Admin**: Block user, approve loan, view alerts

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

---

## 🙏 Acknowledgments

- [React](https://reactjs.org/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [MongoDB](https://www.mongodb.com/)
- [Express.js](https://expressjs.com/)
- [Chart.js](https://www.chartjs.org/)

---

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Issues](issues) page
2. Create a new issue if your problem isn't listed
3. Provide detailed information about your environment and error

---

**⭐ Star this repository if you found it helpful!**
