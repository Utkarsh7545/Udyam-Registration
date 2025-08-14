export interface Step1Data {
  aadhaarNumber: string;
  otp: string;
  isOtpSent: boolean;
  isOtpVerified: boolean;
}

export interface Step2Data {
  panNumber: string;
  applicantName: string;
  fatherName: string;
  mobileNumber: string;
  emailAddress: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other' | '';
}

export interface FormData {
  step1: Step1Data;
  step2: Step2Data;
  currentStep: number;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: ValidationError[];
}

export interface FormSubmissionData {
  aadhaarNumber: string;
  panNumber: string;
  applicantName: string;
  fatherName: string;
  mobileNumber: string;
  emailAddress: string;
  dateOfBirth: string;
  gender: string;
}
