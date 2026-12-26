import { api } from "@/config/api";
import { OTP_REQUEST_TIMEOUT_MS } from "../constants/authFlow";

const OTP_REQUEST_CONFIG = { skipAuth: true, timeout: OTP_REQUEST_TIMEOUT_MS };
const SKIP_AUTH = { skipAuth: true };

export const sendPasswordResetOtp = (email) =>
  api.post("/auth/send-otp", { email }, OTP_REQUEST_CONFIG);

export const resendLoginOtp = (email) =>
  api.post("/auth/resend-login-otp", { email }, OTP_REQUEST_CONFIG);

export const verifyPasswordResetOtp = (email, otp) =>
  api.post("/auth/verify-otp", { email, otp }, SKIP_AUTH);

export const resetPassword = (email, password) =>
  api.patch("/auth/reset-password", { email, password }, SKIP_AUTH);
