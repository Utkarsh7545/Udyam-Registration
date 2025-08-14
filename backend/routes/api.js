import express from 'express';
import registrationController from '../controllers/registrationController.js';

const router = express.Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

// OTP related endpoints
router.post('/send-otp', registrationController.sendOTP);
router.post('/verify-otp', registrationController.verifyOTP);

// PAN validation endpoint
router.post('/validate-pan', registrationController.validatePAN);

// Form submission endpoint
router.post('/submit-form', registrationController.submitForm);

// Registration status endpoint
router.get('/registration/:registrationId', registrationController.getRegistrationStatus);

export default router;
