export class ValidationUtils {
  // Aadhaar number validation (12 digits)
  static validateAadhaar(aadhaar: string): boolean {
    const aadhaarRegex = /^\d{12}$/;
    return aadhaarRegex.test(aadhaar.replace(/\s/g, ''));
  }

  // PAN number validation (5 letters + 4 digits + 1 letter)
  static validatePAN(pan: string): boolean {
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    return panRegex.test(pan.toUpperCase());
  }

  // Mobile number validation (10 digits starting with 6-9)
  static validateMobile(mobile: string): boolean {
    const mobileRegex = /^[6-9]\d{9}$/;
    return mobileRegex.test(mobile);
  }

  // Email validation
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // OTP validation (6 digits)
  static validateOTP(otp: string): boolean {
    const otpRegex = /^\d{6}$/;
    return otpRegex.test(otp);
  }

  // Name validation (only alphabets and spaces)
  static validateName(name: string): boolean {
    const nameRegex = /^[A-Za-z\s]+$/;
    return nameRegex.test(name) && name.trim().length >= 2;
  }

  // Format Aadhaar number with spaces (XXXX XXXX XXXX)
  static formatAadhaar(aadhaar: string): string {
    const cleaned = aadhaar.replace(/\s/g, '');
    return cleaned.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3');
  }

  // Format PAN number in uppercase
  static formatPAN(pan: string): string {
    return pan.toUpperCase();
  }
}
