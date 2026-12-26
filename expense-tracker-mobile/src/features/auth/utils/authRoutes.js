import { OTP_FLOW_MODE } from "../constants/authFlow";

export const buildLoginOtpPath = (email) =>
  `/otp-verification?mode=${OTP_FLOW_MODE.LOGIN}&email=${encodeURIComponent(email)}`;

export const buildResetOtpPath = ({ email, isPasswordCreation }) =>
  `/otp-verification?mode=${OTP_FLOW_MODE.RESET}&email=${encodeURIComponent(email)}&isPasswordCreation=${isPasswordCreation ? "1" : "0"}`;

export const buildPasswordStepPath = ({ email, isPasswordCreation }) =>
  `${isPasswordCreation ? "/create-password" : "/forgot-password"}?email=${encodeURIComponent(email)}&otpVerified=1`;
