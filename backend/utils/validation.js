import Joi from 'joi';

// Validation schemas using Joi
export const validationSchemas = {
  // Aadhaar number validation schema
  aadhaarNumber: Joi.string()
    .pattern(/^\d{12}$/)
    .required()
    .messages({
      'string.pattern.base': 'Aadhaar number must be exactly 12 digits',
      'any.required': 'Aadhaar number is required',
    }),

  // OTP validation schema
  otp: Joi.string()
    .pattern(/^\d{6}$/)
    .required()
    .messages({
      'string.pattern.base': 'OTP must be exactly 6 digits',
      'any.required': 'OTP is required',
    }),

  // PAN number validation schema
  panNumber: Joi.string()
    .pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)
    .required()
    .messages({
      'string.pattern.base': 'PAN number must be in format ABCDE1234F',
      'any.required': 'PAN number is required',
    }),

  // Mobile number validation schema
  mobileNumber: Joi.string()
    .pattern(/^[6-9]\d{9}$/)
    .required()
    .messages({
      'string.pattern.base': 'Mobile number must be 10 digits starting with 6-9',
      'any.required': 'Mobile number is required',
    }),

  // Email validation schema
  emailAddress: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please enter a valid email address',
      'any.required': 'Email address is required',
    }),

  // Name validation schema
  name: Joi.string()
    .pattern(/^[A-Za-z\s]+$/)
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.pattern.base': 'Name can only contain alphabets and spaces',
      'string.min': 'Name must be at least 2 characters long',
      'string.max': 'Name cannot exceed 100 characters',
      'any.required': 'Name is required',
    }),

  // Date validation schema
  dateOfBirth: Joi.date()
    .max('now')
    .required()
    .messages({
      'date.max': 'Date of birth cannot be in the future',
      'any.required': 'Date of birth is required',
    }),

  // Gender validation schema
  gender: Joi.string()
    .valid('Male', 'Female', 'Other')
    .required()
    .messages({
      'any.only': 'Gender must be Male, Female, or Other',
      'any.required': 'Gender is required',
    }),
};

// Complete form validation schema
export const formSubmissionSchema = Joi.object({
  aadhaarNumber: validationSchemas.aadhaarNumber,
  panNumber: validationSchemas.panNumber,
  applicantName: validationSchemas.name,
  fatherName: validationSchemas.name,
  mobileNumber: validationSchemas.mobileNumber,
  emailAddress: validationSchemas.emailAddress,
  dateOfBirth: validationSchemas.dateOfBirth,
  gender: validationSchemas.gender,
});

// Utility functions for validation
export const validateField = (schema, value) => {
  const { error } = schema.validate(value);
  return {
    isValid: !error,
    message: error ? error.details[0].message : null,
  };
};

export const validateFormData = (data) => {
  const { error, value } = formSubmissionSchema.validate(data, { abortEarly: false });
  
  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path[0],
      message: detail.message,
    }));
    return { isValid: false, errors, data: null };
  }
  
  return { isValid: true, errors: [], data: value };
};

// Business logic validations
export const isValidAge = (dateOfBirth) => {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  const age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age >= 18; // Minimum age for registration
};

export const isDuplicateAadhaar = async (aadhaarNumber, executeQuery) => {
  const query = 'SELECT id FROM registrations WHERE aadhaar_number = ?';
  const result = await executeQuery(query, [aadhaarNumber]);
  return result.success && result.data.length > 0;
};

export const isDuplicatePAN = async (panNumber, executeQuery) => {
  const query = 'SELECT id FROM registrations WHERE pan_number = ?';
  const result = await executeQuery(query, [panNumber]);
  return result.success && result.data.length > 0;
};
