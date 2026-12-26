export const OTP_LENGTH = 6;
export const OTP_RESEND_SECONDS = 30;
export const MFA_BACKUP_CODE_LENGTH = 8;
export const OTP_REQUEST_TIMEOUT_MS = 15000;

export const OTP_FLOW_MODE = Object.freeze({
  LOGIN: "login",
  RESET: "reset",
});

export const PASSWORD_RECOVERY_STEP = Object.freeze({
  EMAIL: 1,
  VERIFY: 2,
  PASSWORD: 3,
});
