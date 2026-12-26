import { api } from "@/config/api";

export const fetchMfaStatus = () => api.get("/auth/mfa/status");

export const startMfaSetup = () => api.post("/auth/mfa/setup", {});

export const enableMfa = ({ tempSecret, otp }) =>
  api.post("/auth/mfa/enable", { tempSecret, otp });

export const disableMfa = ({ useOtp, code }) =>
  api.post("/auth/mfa/disable", {
    password: useOtp ? null : code,
    otp: useOtp ? code : null,
    useOtp,
  });

export const regenerateBackupCodes = (otp) =>
  api.post("/auth/mfa/regenerate-backup-codes", { otp });
