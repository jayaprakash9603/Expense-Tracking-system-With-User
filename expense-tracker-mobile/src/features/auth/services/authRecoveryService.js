import { api } from "@/config/api";

const SKIP_AUTH = { skipAuth: true };

export const sendPasswordResetOtp = (email) =>
  api.post("/auth/send-otp", { email }, SKIP_AUTH);

export const resendLoginOtp = (email) =>
  api.post("/auth/resend-login-otp", { email }, SKIP_AUTH);

export const verifyPasswordResetOtp = (email, otp) =>
  api.post("/auth/verify-otp", { email, otp }, SKIP_AUTH);

export const resetPassword = (email, password) =>
  api.patch("/auth/reset-password", { email, password }, SKIP_AUTH);
