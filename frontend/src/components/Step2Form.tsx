import React, { useState } from 'react';
import { User, CreditCard } from 'lucide-react';
import FormInput from './FormInput';
import FormSelect from './FormSelect';
import LoadingButton from './LoadingButton';
import { type Step2Data } from '../types/form.types';
import { ValidationUtils } from '../utils/validation.utils';
import { apiService } from '../services/api.service';

interface Step2FormProps {
  data: Step2Data;
  onDataChange: (data: Step2Data) => void;
  onSubmit: () => void;
}

const Step2Form: React.FC<Step2FormProps> = ({ data, onDataChange, onSubmit }) => {
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);

  // Gender options
  const genderOptions = [
    { value: 'Male', label: 'Male' },
    { value: 'Female', label: 'Female' },
    { value: 'Other', label: 'Other' },
  ];

  // Handle field changes with validation
  const handleFieldChange = (field: keyof Step2Data, value: string) => {
    let processedValue = value;

    // Format PAN number
    if (field === 'panNumber') {
      processedValue = ValidationUtils.formatPAN(value);
    }

    onDataChange({ ...data, [field]: processedValue });

    // Clear field error
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  // Validate all fields
  const validateFields = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    // PAN validation
    if (!data.panNumber) {
      newErrors.panNumber = 'PAN number is required';
    } else if (!ValidationUtils.validatePAN(data.panNumber)) {
      newErrors.panNumber = 'Please enter a valid PAN number (e.g., ABCDE1234F)';
    }

    // Name validation
    if (!data.applicantName) {
      newErrors.applicantName = 'Applicant name is required';
    } else if (!ValidationUtils.validateName(data.applicantName)) {
      newErrors.applicantName = 'Please enter a valid name (alphabets only)';
    }

    // Father's name validation
    if (!data.fatherName) {
      newErrors.fatherName = "Father's name is required";
    } else if (!ValidationUtils.validateName(data.fatherName)) {
      newErrors.fatherName = 'Please enter a valid name (alphabets only)';
    }

    // Mobile validation
    if (!data.mobileNumber) {
      newErrors.mobileNumber = 'Mobile number is required';
    } else if (!ValidationUtils.validateMobile(data.mobileNumber)) {
      newErrors.mobileNumber = 'Please enter a valid 10-digit mobile number';
    }

    // Email validation
    if (!data.emailAddress) {
      newErrors.emailAddress = 'Email address is required';
    } else if (!ValidationUtils.validateEmail(data.emailAddress)) {
      newErrors.emailAddress = 'Please enter a valid email address';
    }

    // Date of birth validation
    if (!data.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    }

    // Gender validation
    if (!data.gender) {
      newErrors.gender = 'Gender is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateFields()) {
      return;
    }

    setLoading(true);

    // First validate PAN
    const panResponse = await apiService.validatePAN(data.panNumber);
    if (!panResponse.success) {
      setErrors({ ...errors, panNumber: panResponse.message || 'PAN validation failed' });
      setLoading(false);
      return;
    }

    // Submit form
    onSubmit();
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <User className="w-8 h-8 text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Personal Details</h2>
        <p className="text-gray-600 text-sm">
          Please provide your PAN and personal information to complete registration
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="grid md:grid-cols-2 gap-4">
          {/* PAN Number */}
          <div className="md:col-span-2">
            <FormInput
              label="PAN Number"
              value={data.panNumber}
              onChange={(value) => handleFieldChange('panNumber', value)}
              placeholder="e.g., ABCDE1234F"
              error={errors.panNumber}
              required
              maxLength={10}
              className="relative"
            />
            <div className="absolute right-3 top-9">
              <CreditCard size={16} className="text-gray-400" />
            </div>
          </div>

          {/* Applicant Name */}
          <FormInput
            label="Applicant Name"
            value={data.applicantName}
            onChange={(value) => handleFieldChange('applicantName', value)}
            placeholder="Full name as per PAN"
            error={errors.applicantName}
            required
          />

          {/* Father's Name */}
          <FormInput
            label="Father's Name"
            value={data.fatherName}
            onChange={(value) => handleFieldChange('fatherName', value)}
            placeholder="Father's full name"
            error={errors.fatherName}
            required
          />

          {/* Mobile Number */}
          <FormInput
            label="Mobile Number"
            type="tel"
            value={data.mobileNumber}
            onChange={(value) => handleFieldChange('mobileNumber', value.replace(/\D/g, '').slice(0, 10))}
            placeholder="10-digit mobile number"
            error={errors.mobileNumber}
            required
            maxLength={10}
          />

          {/* Email Address */}
          <FormInput
            label="Email Address"
            type="email"
            value={data.emailAddress}
            onChange={(value) => handleFieldChange('emailAddress', value)}
            placeholder="your.email@example.com"
            error={errors.emailAddress}
            required
          />

          {/* Date of Birth */}
          <FormInput
            label="Date of Birth"
            type="date"
            value={data.dateOfBirth}
            onChange={(value) => handleFieldChange('dateOfBirth', value)}
            error={errors.dateOfBirth}
            required
          />

          {/* Gender */}
          <FormSelect
            label="Gender"
            value={data.gender}
            onChange={(value) => handleFieldChange('gender', value as Step2Data['gender'])}
            options={genderOptions}
            error={errors.gender}
            required
          />
        </div>

        {/* Submit Button */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <LoadingButton
            onClick={handleSubmit}
            loading={loading}
            className="w-full md:w-auto md:min-w-[200px] float-right"
          >
            Submit Application
          </LoadingButton>
        </div>
      </div>
    </div>
  );
};

export default Step2Form;
