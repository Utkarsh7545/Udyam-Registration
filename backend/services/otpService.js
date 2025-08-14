import { executeQuery } from '../config/database.js';

class OTPService {
  constructor() {
    this.otpExpireMinutes = parseInt(process.env.OTP_EXPIRY_MINUTES) || 10;
  }

  // Generate 6-digit OTP
  generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Send OTP (Mock implementation - in real scenario, integrate with SMS gateway)
  async sendOTP(aadhaarNumber) {
    try {
      const otp = this.generateOTP();
      const expiresAt = new Date(Date.now() + this.otpExpireMinutes * 60 * 1000);

      // Store OTP in database
      const query = `
        INSERT INTO otp_verifications (aadhaar_number, otp_code, expires_at)
        VALUES (?, ?, ?)
      `;
      
      const result = await executeQuery(query, [aadhaarNumber, otp, expiresAt]);

      if (!result.success) {
        throw new Error('Failed to store OTP');
      }

      // In real implementation, send SMS here
      console.log(`📱 OTP for Aadhaar ${aadhaarNumber}: ${otp}`);

      return {
        success: true,
        message: 'OTP sent successfully',
        // Don't send OTP back in production
        otp: process.env.NODE_ENV === 'development' ? otp : undefined,
      };
    } catch (error) {
      console.error('OTP service error:', error);
      return {
        success: false,
        message: 'Failed to send OTP',
      };
    }
  }

  // Verify OTP
  async verifyOTP(aadhaarNumber, otpCode) {
    try {
      // Get the latest valid OTP for this Aadhaar number
      const query = `
        SELECT id, otp_code, expires_at, is_verified
        FROM otp_verifications
        WHERE aadhaar_number = ? AND otp_code = ? AND expires_at > NOW()
        ORDER BY created_at DESC
        LIMIT 1
      `;

      const result = await executeQuery(query, [aadhaarNumber, otpCode]);

      if (!result.success) {
        throw new Error('Database error during OTP verification');
      }

      if (result.data.length === 0) {
        return {
          success: false,
          message: 'Invalid or expired OTP',
        };
      }

      const otpRecord = result.data[0];

      if (otpRecord.is_verified) {
        return {
          success: false,
          message: 'OTP has already been used',
        };
      }

      // Mark OTP as verified
      const updateQuery = `
        UPDATE otp_verifications
        SET is_verified = TRUE
        WHERE id = ?
      `;

      const updateResult = await executeQuery(updateQuery, [otpRecord.id]);

      if (!updateResult.success) {
        throw new Error('Failed to update OTP verification status');
      }

      return {
        success: true,
        message: 'OTP verified successfully',
      };
    } catch (error) {
      console.error('OTP verification error:', error);
      return {
        success: false,
        message: 'OTP verification failed',
      };
    }
  }

  // Clean expired OTPs (utility function)
  async cleanExpiredOTPs() {
    try {
      const query = 'DELETE FROM otp_verifications WHERE expires_at < NOW()';
      const result = await executeQuery(query);
      
      if (result.success) {
        console.log('Expired OTPs cleaned successfully');
      }
    } catch (error) {
      console.error('Error cleaning expired OTPs:', error);
    }
  }
}

export default new OTPService();
