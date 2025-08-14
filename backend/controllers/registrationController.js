import { executeQuery } from '../config/database.js';
import { validateField, validateFormData, validationSchemas, isDuplicateAadhaar, isDuplicatePAN } from '../utils/validation.js';
import otpService from '../services/otpService.js';
import panService from '../services/panService.js';

export class RegistrationController {
  // Send OTP to Aadhaar number
  async sendOTP(req, res) {
    try {
      const { aadhaarNumber } = req.body;

      // Validate Aadhaar number
      const validation = validateField(validationSchemas.aadhaarNumber, aadhaarNumber);
      if (!validation.isValid) {
        return res.status(400).json({
          success: false,
          message: validation.message,
        });
      }

      // Check if Aadhaar is already registered
      const isDuplicate = await isDuplicateAadhaar(aadhaarNumber, executeQuery);
      if (isDuplicate) {
        return res.status(400).json({
          success: false,
          message: 'This Aadhaar number is already registered',
        });
      }

      // Send OTP
      const result = await otpService.sendOTP(aadhaarNumber);

      if (result.success) {
        res.json({
          success: true,
          message: 'OTP sent successfully to your registered mobile number',
          // Include OTP in development mode for testing
          ...(process.env.NODE_ENV === 'development' && { otp: result.otp }),
        });
      } else {
        res.status(500).json(result);
      }
    } catch (error) {
      console.error('Send OTP error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }

  // Verify OTP
  async verifyOTP(req, res) {
    try {
      const { aadhaarNumber, otp } = req.body;

      // Validate input
      const aadhaarValidation = validateField(validationSchemas.aadhaarNumber, aadhaarNumber);
      const otpValidation = validateField(validationSchemas.otp, otp);

      if (!aadhaarValidation.isValid) {
        return res.status(400).json({
          success: false,
          message: aadhaarValidation.message,
        });
      }

      if (!otpValidation.isValid) {
        return res.status(400).json({
          success: false,
          message: otpValidation.message,
        });
      }

      // Verify OTP
      const result = await otpService.verifyOTP(aadhaarNumber, otp);

      if (result.success) {
        res.json({
          success: true,
          message: 'OTP verified successfully',
        });
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      console.error('Verify OTP error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }

  // Validate PAN number
  async validatePAN(req, res) {
    try {
      const { panNumber } = req.body;

      // Validate PAN format
      const validation = validateField(validationSchemas.panNumber, panNumber);
      if (!validation.isValid) {
        return res.status(400).json({
          success: false,
          message: validation.message,
        });
      }

      // Validate PAN with service
      const result = await panService.validatePAN(panNumber);

      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      console.error('PAN validation error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }

  // Submit complete registration form
  async submitForm(req, res) {
    try {
      const formData = req.body;

      // Validate all form data
      const validation = validateFormData(formData);
      if (!validation.isValid) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: validation.errors,
        });
      }

      const validData = validation.data;

      // Check for duplicates
      const isDuplicateAadhaarFound = await isDuplicateAadhaar(validData.aadhaarNumber, executeQuery);
      const isDuplicatePANFound = await isDuplicatePAN(validData.panNumber, executeQuery);

      if (isDuplicateAadhaarFound) {
        return res.status(400).json({
          success: false,
          message: 'This Aadhaar number is already registered',
        });
      }

      if (isDuplicatePANFound) {
        return res.status(400).json({
          success: false,
          message: 'This PAN number is already registered',
        });
      }

      // Insert registration data
      const insertQuery = `
        INSERT INTO registrations (
          aadhaar_number, pan_number, applicant_name, father_name,
          mobile_number, email_address, date_of_birth, gender
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const insertParams = [
        validData.aadhaarNumber,
        validData.panNumber,
        validData.applicantName,
        validData.fatherName,
        validData.mobileNumber,
        validData.emailAddress,
        validData.dateOfBirth,
        validData.gender,
      ];

      const result = await executeQuery(insertQuery, insertParams);

      if (result.success) {
        // Get the inserted record ID
        const registrationId = result.data.insertId;

        res.json({
          success: true,
          message: 'Registration submitted successfully',
          data: {
            registrationId,
            referenceNumber: `UDYAM${registrationId.toString().padStart(8, '0')}`,
            status: 'PENDING',
            submittedAt: new Date().toISOString(),
          },
        });
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Form submission error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to submit registration. Please try again.',
      });
    }
  }

  // Get registration status
  async getRegistrationStatus(req, res) {
    try {
      const { registrationId } = req.params;

      const query = `
        SELECT id, aadhaar_number, pan_number, applicant_name,
               registration_status, created_at, updated_at
        FROM registrations
        WHERE id = ?
      `;

      const result = await executeQuery(query, [registrationId]);

      if (!result.success) {
        throw new Error(result.error);
      }

      if (result.data.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Registration not found',
        });
      }

      const registration = result.data[0];
      
      res.json({
        success: true,
        data: {
          registrationId: registration.id,
          referenceNumber: `UDYAM${registration.id.toString().padStart(8, '0')}`,
          applicantName: registration.applicant_name,
          status: registration.registration_status,
          submittedAt: registration.created_at,
          lastUpdated: registration.updated_at,
        },
      });
    } catch (error) {
      console.error('Get registration status error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }
}

export default new RegistrationController();
