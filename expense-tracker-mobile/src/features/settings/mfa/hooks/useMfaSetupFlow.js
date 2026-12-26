import { useState } from "react";
import { safeApiCall } from "@/shared/utils/network/safeApiCall";
import { enableMfa, startMfaSetup } from "../services/mfaService";

export const MFA_SETUP_STEP = Object.freeze({
  SCAN: 0,
  VERIFY: 1,
  BACKUP_CODES: 2,
});

export function useMfaSetupFlow({ onEnabled }) {
  const [setupData, setSetupData] = useState(null);
  const [step, setStep] = useState(MFA_SETUP_STEP.SCAN);
  const [backupCodes, setBackupCodes] = useState([]);
  const [isWorking, setIsWorking] = useState(false);
  const [serverError, setServerError] = useState("");

  const isSetupActive = Boolean(setupData);

  const startSetup = async () => {
    setIsWorking(true);
    setServerError("");
    const { data, error } = await safeApiCall(startMfaSetup);
    setIsWorking(false);
    if (error) {
      setServerError(error.message);
      return { success: false, error: error.message };
    }
    setSetupData(data);
    setStep(MFA_SETUP_STEP.SCAN);
    return { success: true };
  };

  const verifyAndEnable = async (otp) => {
    setIsWorking(true);
    setServerError("");
    const { data, error } = await safeApiCall(() =>
      enableMfa({ tempSecret: setupData.secret, otp }),
    );
    setIsWorking(false);
    if (error) {
      setServerError(error.message);
      return { success: false, error: error.message };
    }
    setBackupCodes(data.backupCodes);
    setStep(MFA_SETUP_STEP.BACKUP_CODES);
    onEnabled?.();
    return { success: true };
  };

  const goToStep = (nextStep) => {
    setServerError("");
    setStep(nextStep);
  };

  const finishSetup = () => {
    setSetupData(null);
    setBackupCodes([]);
    setStep(MFA_SETUP_STEP.SCAN);
  };

  return {
    setupData,
    step,
    backupCodes,
    isWorking,
    serverError,
    isSetupActive,
    startSetup,
    verifyAndEnable,
    goToStep,
    finishSetup,
    clearError: () => setServerError(""),
  };
}

export default useMfaSetupFlow;
