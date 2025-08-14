import React, { useState } from 'react';
import { Shield, Smartphone } from 'lucide-react';
import FormInput from './FormInput';
import LoadingButton from './LoadingButton';
import { type Step1Data } from '../types/form.types';
import { ValidationUtils } from '../utils/validation.utils';
import { apiService } from '../services/api.service';

interface Step1FormProps {
  data: Step1Data;
  onDataChange: (data: Step1Data) => void;
  onNext: () => void;
}

const Step1Form: React.FC<Step1FormProps> = ({ data, onDataChange, onNext }) => {
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  // Handle Aadhaar number input with formatting
  const handleAadhaarChange = (value: string) => {
    const cleanValue = value.replace(/\s/g, '');
    const formattedValue = cleanValue.length <= 12 ? ValidationUtils.formatAadhaar(cleanValue) : data.aadhaarNumber;
    
    onDataChange({
      ...data,
      aadhaarNumber: formattedValue,
      isOtpSent: false,
      isOtpVerified: false,
      otp: '',
    });

    // Clear errors
    if (errors.aadhaarNumber) {
      setErrors({ ...errors, aadhaarNumber: '' });
    }
  };

  // Handle OTP input
  const handleOtpChange = (value: string) => {
    const numericValue = value.replace(/\D/g, '').slice(0, 6);
    onDataChange({ ...data, otp: numericValue });

    if (errors.otp) {
      setErrors({ ...errors, otp: '' });
    }
  };

  // Send OTP to Aadhaar number
  const handleSendOTP = async () => {
    if (!ValidationUtils.validateAadhaar(data.aadhaarNumber)) {
      setErrors({ ...errors, aadhaarNumber: 'Please enter a valid 12-digit Aadhaar number' });
      return;
    }

    setOtpLoading(true);
    const response = await apiService.sendOTP(data.aadhaarNumber.replace(/\s/g, ''));

    if (response.success) {
      onDataChange({ ...data, isOtpSent: true });
      setErrors({});
    } else {
      setErrors({ ...errors, aadhaarNumber: response.message || 'Failed to send OTP' });
    }

    setOtpLoading(false);
  };

  // Verify OTP
  const handleVerifyOTP = async () => {
    if (!ValidationUtils.validateOTP(data.otp)) {
      setErrors({ ...errors, otp: 'Please enter a valid 6-digit OTP' });
      return;
    }

    setLoading(true);
    const response = await apiService.verifyOTP(data.aadhaarNumber.replace(/\s/g, ''), data.otp);

    if (response.success) {
      onDataChange({ ...data, isOtpVerified: true });
      setErrors({});
      setTimeout(onNext, 1000); // Small delay for better UX
    } else {
      setErrors({ ...errors, otp: response.message || 'Invalid OTP' });
    }

    setLoading(false);
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Shield className="w-8 h-8 text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Aadhaar Verification</h2>
        <p className="text-gray-600 text-sm">
          Please enter your 12-digit Aadhaar number to proceed with registration
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        {/* Aadhaar Number Input */}
        <FormInput
          label="Aadhaar Number"
          value={data.aadhaarNumber}
          onChange={handleAadhaarChange}
          placeholder="XXXX XXXX XXXX"
          error={errors.aadhaarNumber}
          required
          maxLength={14}
          pattern="[0-9\s]*"
        />

        {/* Send OTP Button */}
        {!data.isOtpSent && (
          <LoadingButton
            onClick={handleSendOTP}
            loading={otpLoading}
            disabled={!data.aadhaarNumber || data.aadhaarNumber.replace(/\s/g, '').length !== 12}
            className="w-full mb-4"
          >
            <Smartphone size={16} />
            Send OTP
          </LoadingButton>
        )}

        {/* OTP Input */}
        {data.isOtpSent && !data.isOtpVerified && (
          <>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-green-700">
                OTP has been sent to your registered mobile number linked with Aadhaar ending in ****
                {data.aadhaarNumber.slice(-4)}
              </p>
            </div>

            <FormInput
              label="Enter OTP"
              value={data.otp}
              onChange={handleOtpChange}
              placeholder="6-digit OTP"
              error={errors.otp}
              required
              maxLength={6}
              pattern="[0-9]*"
            />

            <div className="flex gap-3">
              <LoadingButton
                onClick={handleVerifyOTP}
                loading={loading}
                disabled={!data.otp || data.otp.length !== 6}
                className="flex-1"
              >
                Verify OTP
              </LoadingButton>
              <LoadingButton
                onClick={handleSendOTP}
                loading={otpLoading}
                variant="secondary"
                className="flex-1"
              >
                Resend OTP
              </LoadingButton>
            </div>
          </>
        )}

        {/* Success Message */}
        {data.isOtpVerified && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <Shield className="w-6 h-6 text-green-600" />
            </div>
            <p className="text-green-700 font-medium">Aadhaar Verified Successfully!</p>
            <p className="text-sm text-green-600 mt-1">Proceeding to next step...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Step1Form;
