import { buildLoginOtpPath } from "./authRoutes";

const ADMIN_ROLE_NAMES = ["ADMIN", "ROLE_ADMIN"];

const isAdminRoleName = (roleName) =>
  ADMIN_ROLE_NAMES.includes(String(roleName || "").toUpperCase());

export function resolvePostLoginPath(loginPayload = {}) {
  const isAdminMode = String(loginPayload.currentMode || "").toUpperCase() === "ADMIN";
  const hasAdminRole =
    isAdminRoleName(loginPayload.role) ||
    isAdminRoleName(loginPayload.user?.role) ||
    (loginPayload.user?.roles || []).some(isAdminRoleName);

  return isAdminMode || hasAdminRole ? "/admin/dashboard" : "/dashboard";
}

export function resolveLoginContinuation(loginResult, fallbackEmail) {
  const flow = loginResult?.data || {};

  if (flow.mfaRequired) {
    return {
      path: "/mfa",
      state: { mfaToken: flow.mfaToken, email: flow.email || fallbackEmail },
    };
  }

  if (flow.twoFactorRequired) {
    return { path: buildLoginOtpPath(flow.email || fallbackEmail) };
  }

  return null;
}
