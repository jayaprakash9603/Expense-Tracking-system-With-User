import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { MfaVerificationForm } from "../components/form/MfaVerificationForm";

export function MfaVerificationPage() {
  const location = useLocation();
  const mfaToken = location.state?.mfaToken;

  if (!mfaToken) {
    return <Navigate to="/login" replace />;
  }

  return <MfaVerificationForm mfaToken={mfaToken} email={location.state?.email || ""} />;
}

export default MfaVerificationPage;
