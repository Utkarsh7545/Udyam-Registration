# Udyam Registration Form

A complete implementation of the first two steps of the Udyam registration process, built with React/TypeScript frontend and Node.js/Express backend with MySQL database.

## 🎯 Project Overview

This project replicates the Udyam registration portal's initial steps:
- **Step 1**: Aadhaar verification with OTP
- **Step 2**: PAN validation and personal details collection

## 🏗️ Architecture

### Frontend (React + TypeScript + Vite)
- **Components**: Modular, reusable UI components
- **State Management**: React hooks for form state
- **Validation**: Real-time client-side validation
- **API Integration**: Axios for HTTP requests
- **Styling**: Tailwind CSS with responsive design

### Backend (Node.js + Express + MySQL)
- **API Layer**: RESTful endpoints with Express.js
- **Database**: MySQL with connection pooling
- **Validation**: Server-side validation with Joi
- **Services**: Modular business logic (OTP, PAN validation)
- **Security**: Input sanitization and error handling

## 📁 Project Structure

```
udyam-registration-app/
├── src/                          # Frontend source code
│   ├── components/               # Reusable UI components
│   │   ├── FormInput.tsx        # Input field component
│   │   ├── FormSelect.tsx       # Select dropdown component
│   │   ├── LoadingButton.tsx    # Button with loading state
│   │   ├── ProgressTracker.tsx  # Step progress indicator
│   │   ├── Step1Form.tsx        # Aadhaar verification form
│   │   └── Step2Form.tsx        # Personal details form
│   ├── services/                # API service layer
│   │   └── api.service.ts       # HTTP client wrapper
│   ├── types/                   # TypeScript type definitions
│   │   └── form.types.ts        # Form data interfaces
│   ├── utils/                   # Utility functions
│   │   └── validation.utils.ts  # Client-side validation
│   └── App.tsx                  # Main application component
├── server/                       # Backend source code
│   ├── config/                  # Configuration files
│   │   └── database.js          # Database connection setup
│   ├── controllers/             # Request handlers
│   │   └── registrationController.js
│   ├── middleware/              # Express middleware
│   │   ├── errorHandler.js      # Global error handling
│   │   └── requestLogger.js     # Request logging
│   ├── routes/                  # API route definitions
│   │   └── api.js              # Main API routes
│   ├── services/               # Business logic services
│   │   ├── otpService.js       # OTP generation & verification
│   │   └── panService.js       # PAN validation service
│   ├── utils/                  # Utility functions
│   │   └── validation.js       # Server-side validation
│   ├── database/               # Database schema
│   │   └── schema.sql          # MySQL table definitions
│   └── server.js               # Express server entry point
└── README.md                   # Project documentation
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### Database Setup
1. Install and start MySQL server
2. Create a database named `udyam_registration`
3. Run the schema script:
```sql
mysql -u your_username -p udyam_registration < server/database/schema.sql
```

### Backend Setup
1. Navigate to server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:3001`

### Frontend Setup
1. Navigate to project root:
```bash
cd ..
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## 📝 API Documentation

### Endpoints

#### POST `/api/send-otp`
Send OTP to Aadhaar-linked mobile number
- **Body**: `{ aadhaarNumber: string }`
- **Response**: `{ success: boolean, message: string }`

#### POST `/api/verify-otp`
Verify OTP entered by user
- **Body**: `{ aadhaarNumber: string, otp: string }`
- **Response**: `{ success: boolean, message: string }`

#### POST `/api/validate-pan`
Validate PAN number
- **Body**: `{ panNumber: string }`
- **Response**: `{ success: boolean, message: string, data?: object }`

#### POST `/api/submit-form`
Submit complete registration form
- **Body**: Complete form data object
- **Response**: `{ success: boolean, message: string, data?: object }`

## 🔧 Features

### Step 1: Aadhaar Verification
- ✅ 12-digit Aadhaar number validation
- ✅ OTP generation and SMS simulation
- ✅ OTP verification with expiry handling
- ✅ Formatted Aadhaar display (XXXX XXXX XXXX)
- ✅ Resend OTP functionality

### Step 2: Personal Details
- ✅ PAN number validation (ABCDE1234F format)
- ✅ Real-time form validation
- ✅ Personal information collection
- ✅ Gender selection dropdown
- ✅ Date validation

### UI/UX Features
- ✅ Responsive mobile-first design
- ✅ Progress tracker with step indicators
- ✅ Loading states and animations
- ✅ Error handling with user-friendly messages
- ✅ Government portal inspired design
- ✅ Accessibility considerations

### Backend Features
- ✅ RESTful API design
- ✅ MySQL database with proper schema
- ✅ Input validation and sanitization
- ✅ Error handling and logging
- ✅ OTP expiry management
- ✅ Duplicate registration prevention

## 🧪 Testing

### Manual Testing
1. Start both frontend and backend servers
2. Navigate to `http://localhost:5173`
3. Test the complete flow:
   - Enter Aadhaar number (any 12-digit number)
   - Send and verify OTP (check console for OTP in development mode)
   - Fill personal details with valid PAN
   - Submit form

### Sample Test Data
- **Aadhaar**: `123456789012` (any 12 digits)
- **PAN**: `ABCDE1234F` (avoid `AAAAA0000A`, `BBBBB1111B`, `CCCCC2222C` as these are marked invalid)
- **Mobile**: `9876543210`
- **Email**: `test@example.com`

## 🔒 Security Features

- Input validation on both client and server
- SQL injection prevention using parameterized queries
- XSS protection through input sanitization
- CORS configuration for secure cross-origin requests
- Error handling without information leakage
- OTP expiry and single-use validation

## 🚀 Production Deployment

### Environment Variables
Configure the following in production:
```bash
DB_HOST=your_production_db_host
DB_USER=your_db_user
DB_PASSWORD=your_secure_password
DB_NAME=udyam_registration
NODE_ENV=production
```

### Security Checklist
- [ ] Use HTTPS in production
- [ ] Implement rate limiting for OTP endpoints
- [ ] Use secure session management
- [ ] Enable database SSL connections
- [ ] Implement proper logging and monitoring
- [ ] Use real SMS gateway for OTP delivery
- [ ] Integrate with actual PAN validation API

## 📊 Database Schema

### Tables
- **registrations**: Main table storing user applications
- **otp_verifications**: OTP tracking and validation
- **pan_validations**: PAN validation logs

### Indexes
- Optimized queries with proper indexing on frequently searched columns
- Composite indexes for multi-column searches

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
