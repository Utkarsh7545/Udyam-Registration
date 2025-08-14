import axios from "axios";
import { type ApiResponse, type FormSubmissionData } from "../types/form.types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

// Helper function to check if error is an axios error
function isAxiosError(error: unknown): error is {
  response?: {
    data?: { message?: string; errors?: { field: string; message: string }[] };
  };
} {
  return typeof error === "object" && error !== null && "response" in error;
}

class ApiService {
  private api;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }

  // Send OTP to Aadhaar number
  async sendOTP(aadhaarNumber: string): Promise<ApiResponse> {
    try {
      const response = await this.api.post("/send-otp", { aadhaarNumber });
      return response.data;
    } catch (error: unknown) {
      if (isAxiosError(error)) {
        return {
          success: false,
          message: error.response?.data?.message || "Failed to send OTP",
        };
      }
      return {
        success: false,
        message: "Failed to send OTP",
      };
    }
  }

  // Verify OTP
  async verifyOTP(aadhaarNumber: string, otp: string): Promise<ApiResponse> {
    try {
      const response = await this.api.post("/verify-otp", {
        aadhaarNumber,
        otp,
      });
      return response.data;
    } catch (error: unknown) {
      if (isAxiosError(error)) {
        return {
          success: false,
          message: error.response?.data?.message || "OTP verification failed",
        };
      }
      return {
        success: false,
        message: "OTP verification failed",
      };
    }
  }

  // Validate PAN number
  async validatePAN(panNumber: string): Promise<ApiResponse> {
    try {
      const response = await this.api.post("/validate-pan", { panNumber });
      return response.data;
    } catch (error: unknown) {
      if (isAxiosError(error)) {
        return {
          success: false,
          message: error.response?.data?.message || "PAN validation failed",
        };
      }
      return {
        success: false,
        message: "PAN validation failed",
      };
    }
  }

  // Submit complete form
  async submitForm(formData: FormSubmissionData): Promise<ApiResponse> {
    try {
      const response = await this.api.post("/submit-form", formData);
      return response.data;
    } catch (error: unknown) {
      if (isAxiosError(error)) {
        return {
          success: false,
          message: error.response?.data?.message || "Form submission failed",
          errors: error.response?.data?.errors || [],
        };
      }
      return {
        success: false,
        message: "Form submission failed",
        errors: [],
      };
    }
  }
}

export const apiService = new ApiService();
