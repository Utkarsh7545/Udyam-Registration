import { useState } from 'react';
import { CheckCircle, Building2 } from 'lucide-react';
import ProgressTracker from './components/ProgressTracker';
import Step1Form from './components/Step1Form';
import Step2Form from './components/Step2Form';
import LoadingButton from './components/LoadingButton';
import { type FormData, type FormSubmissionData } from './types/form.types';
import { apiService } from './services/api.service';

function App() {
  // Initial form state
  const [formData, setFormData] = useState<FormData>({
    step1: {
      aadhaarNumber: '',
      otp: '',
      isOtpSent: false,
      isOtpVerified: false,
    },
    step2: {
      panNumber: '',
      applicantName: '',
      fatherName: '',
      mobileNumber: '',
      emailAddress: '',
      dateOfBirth: '',
      gender: '',
    },
    currentStep: 1,
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionLoading, setSubmissionLoading] = useState(false);

  // Handle step 1 data changes
  const handleStep1Change = (step1Data: FormData['step1']) => {
    setFormData({ ...formData, step1: step1Data });
  };

  // Handle step 2 data changes
  const handleStep2Change = (step2Data: FormData['step2']) => {
    setFormData({ ...formData, step2: step2Data });
  };

  // Move to next step
  const handleNextStep = () => {
    setFormData({ ...formData, currentStep: formData.currentStep + 1 });
  };

  // Move to previous step
  const handlePrevStep = () => {
    setFormData({ ...formData, currentStep: formData.currentStep - 1 });
  };

  // Submit complete form
  const handleFormSubmit = async () => {
    setSubmissionLoading(true);

    const submissionData: FormSubmissionData = {
      aadhaarNumber: formData.step1.aadhaarNumber.replace(/\s/g, ''),
      panNumber: formData.step2.panNumber,
      applicantName: formData.step2.applicantName,
      fatherName: formData.step2.fatherName,
      mobileNumber: formData.step2.mobileNumber,
      emailAddress: formData.step2.emailAddress,
      dateOfBirth: formData.step2.dateOfBirth,
      gender: formData.step2.gender,
    };

    const response = await apiService.submitForm(submissionData);

    if (response.success) {
      setIsSubmitted(true);
    } else {
      alert(response.message || 'Failed to submit form. Please try again.');
    }

    setSubmissionLoading(false);
  };

  // Reset form
  const handleStartOver = () => {
    setFormData({
      step1: {
        aadhaarNumber: '',
        otp: '',
        isOtpSent: false,
        isOtpVerified: false,
      },
      step2: {
        panNumber: '',
        applicantName: '',
        fatherName: '',
        mobileNumber: '',
        emailAddress: '',
        dateOfBirth: '',
        gender: '',
      },
      currentStep: 1,
    });
    setIsSubmitted(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Building2 className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Udyam Registration</h1>
                <p className="text-xs text-gray-600">Ministry of MSME, Government of India</p>
              </div>
            </div>
            <div className="text-sm text-gray-600">
              Step {formData.currentStep} of 2
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isSubmitted ? (
          <>
            {/* Progress Tracker */}
            <ProgressTracker currentStep={formData.currentStep} totalSteps={2} />

            {/* Form Steps */}
            <div className="relative">
              {formData.currentStep === 1 && (
                <Step1Form
                  data={formData.step1}
                  onDataChange={handleStep1Change}
                  onNext={handleNextStep}
                />
              )}

              {formData.currentStep === 2 && (
                <div>
                  <Step2Form
                    data={formData.step2}
                    onDataChange={handleStep2Change}
                    onSubmit={handleFormSubmit}
                  />

                  {/* Navigation */}
                  <div className="flex justify-between items-center mt-8 max-w-2xl mx-auto">
                    <LoadingButton
                      onClick={handlePrevStep}
                      loading={false}
                      variant="secondary"
                    >
                      Previous Step
                    </LoadingButton>
                    <div className="text-sm text-gray-600">
                      Review and submit your application
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          /* Success Page */
          <div className="max-w-md mx-auto text-center">
            <div className="bg-white rounded-lg shadow-md p-8">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Registration Submitted Successfully!
              </h2>
              <p className="text-gray-600 mb-6">
                Your Udyam registration application has been submitted. You will receive a confirmation
                email shortly with your application reference number.
              </p>
              <LoadingButton
                onClick={handleStartOver}
                loading={false}
                variant="secondary"
                className="w-full"
              >
                Start New Registration
              </LoadingButton>
            </div>
          </div>
        )}

        {/* Loading Overlay */}
        {submissionLoading && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-8 text-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-lg font-medium text-gray-900">Submitting Application...</p>
              <p className="text-sm text-gray-600 mt-2">Please wait while we process your information</p>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-600">
            <p>&copy; 2025 Ministry of Micro, Small and Medium Enterprises, Government of India</p>
            <p className="mt-1">For technical support, contact: support@udyamregistration.gov.in</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
