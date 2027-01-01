import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, AlertCircle, KeyRound } from "lucide-react";
import { verifyMfaAction } from "@/redux/auth/auth.actions";
import { toast } from "@/shared/components/overlay/AppToast";
import { Alert, AlertDescription, Button, Input } from "@/shared/components/app-shadcn";
import { AppButton } from "@/shared/components/form/AppButton";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { MFA_BACKUP_CODE_LENGTH, OTP_LENGTH } from "../../constants/authFlow";
import { resolveAuthMessage } from "../../utils/resolveAuthMessage";
import { resolvePostLoginPath } from "../../utils/loginFlowNavigation";
import { AuthFormHeader } from "../common/AuthFormHeader";
import { TotpCodeInput } from "../common/TotpCodeInput";
import { authAlertClassName, authInputClassName, authPrimaryButtonClassName } from "./authFormClasses";

const normalizeBackupCode = (rawValue) => rawValue.replace(/-/g, "").toUpperCase();

export function MfaVerificationForm({ mfaToken, email }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [isBackupMode, setIsBackupMode] = useState(false);
  const [authenticatorCode, setAuthenticatorCode] = useState("");
  const [backupCode, setBackupCode] = useState("");
  const [serverError, setServerError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const verifyWithCode = async (otp, isBackupCodeAttempt) => {
    setIsVerifying(true);
    setServerError("");
    const result = await dispatch(verifyMfaAction({ mfaToken, otp, isBackupCode: isBackupCodeAttempt }));
    setIsVerifying(false);

    if (!result.success) {
      setServerError(resolveAuthMessage(result.error, t, "auth.mfa.invalidCode"));
      if (!isBackupCodeAttempt) setAuthenticatorCode("");
      return;
    }

    toast.success(t("auth.mfa.loginSuccess"));
    navigate(resolvePostLoginPath(result.data), { replace: true });
  };

  const handleBackupCodeSubmit = (event) => {
    event.preventDefault();
    const normalizedCode = normalizeBackupCode(backupCode);
    if (normalizedCode.length !== MFA_BACKUP_CODE_LENGTH) {
      setServerError(t("auth.mfa.backupCodeFormat"));
      return;
    }
    verifyWithCode(normalizedCode, true);
  };

  const switchCodeMode = () => {
    setIsBackupMode((current) => !current);
    setServerError("");
    setAuthenticatorCode("");
    setBackupCode("");
  };

  const isAuthenticatorCodeComplete = authenticatorCode.length === OTP_LENGTH;
  const isBackupCodeComplete = normalizeBackupCode(backupCode).length === MFA_BACKUP_CODE_LENGTH;

  return (
    <div className="space-y-6">
      <AuthFormHeader
        icon={ShieldCheck}
        title={t("auth.mfa.title")}
        description={isBackupMode ? t("auth.mfa.backupSubtitle") : t("auth.mfa.subtitle")}
      />

      {email ? (
        <p className="rounded-xl bg-muted px-3 py-2 text-center text-sm text-muted-foreground">
          {t("auth.mfa.signingInAs")}{" "}
          <span className="font-semibold text-foreground">{email}</span>
        </p>
      ) : null}

      {serverError ? (
        <Alert variant="destructive" className={authAlertClassName}>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="m-0">{serverError}</AlertDescription>
        </Alert>
      ) : null}

      {isBackupMode ? (
        <form className="space-y-5" onSubmit={handleBackupCodeSubmit} noValidate>
          <Input
            value={backupCode}
            onChange={(event) => setBackupCode(event.target.value.toUpperCase())}
            placeholder={t("auth.mfa.backupCodePlaceholder")}
            autoComplete="off"
            disabled={isVerifying}
            aria-label={t("auth.mfa.backupCodePlaceholder")}
            className={`${authInputClassName} text-center font-mono tracking-widest`}
          />
          <AppButton
            type="submit"
            isLoading={isVerifying}
            disabled={!isBackupCodeComplete}
            className={authPrimaryButtonClassName}
          >
            {t("auth.mfa.verifyButton")}
          </AppButton>
        </form>
      ) : (
        <div className="space-y-5">
          <TotpCodeInput
            value={authenticatorCode}
            onChange={setAuthenticatorCode}
            onComplete={(completeCode) => verifyWithCode(completeCode, false)}
            disabled={isVerifying}
            autoFocus
          />
          <AppButton
            type="button"
            isLoading={isVerifying}
            disabled={!isAuthenticatorCodeComplete}
            className={authPrimaryButtonClassName}
            onClick={() => verifyWithCode(authenticatorCode, false)}
          >
            {t("auth.mfa.verifyButton")}
          </AppButton>
        </div>
      )}

      <div className="flex flex-col items-center gap-2">
        <Button
          type="button"
          variant="link"
          className="h-auto gap-1.5 p-0 text-sm font-medium text-primary"
          onClick={switchCodeMode}
        >
          <KeyRound className="h-3.5 w-3.5" />
          {isBackupMode ? t("auth.mfa.useAuthenticatorCode") : t("auth.mfa.useBackupCode")}
        </Button>
        <Button
          type="button"
          variant="link"
          className="h-auto p-0 text-sm font-normal text-muted-foreground"
          onClick={() => navigate("/login")}
        >
          {t("auth.mfa.backToLogin")}
        </Button>
      </div>
    </div>
  );
}

export default MfaVerificationForm;
