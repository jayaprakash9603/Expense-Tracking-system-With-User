import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { KeyRound, AlertCircle, Loader2, ArrowLeft } from "lucide-react";
import { loginUserAction } from "@/redux/auth/auth.actions";
import { safeApiCall } from "@/shared/utils/network/safeApiCall";
import { toast } from "@/shared/components/overlay/AppToast";
import { Alert, AlertDescription, Button } from "@/shared/components/app-shadcn";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { PASSWORD_RECOVERY_STEP } from "../../constants/authFlow";
import { buildPasswordStepPath, buildResetOtpPath } from "../../utils/authRoutes";
import { resolveAuthMessage } from "../../utils/resolveAuthMessage";
import { resolveLoginContinuation, resolvePostLoginPath } from "../../utils/loginFlowNavigation";
import { resetPassword, sendPasswordResetOtp } from "../../services/authRecoveryService";
import { AuthFormHeader } from "../common/AuthFormHeader";
import { AuthStepIndicator } from "../common/AuthStepIndicator";
import { EmailRecoveryStep } from "./EmailRecoveryStep";
import { NewPasswordStep } from "./NewPasswordStep";
import { authAlertClassName, authPrimaryButtonClassName } from "./authFormClasses";

function AutoSendOtpStatus({ isSending, hasError, onRetry }) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col items-center gap-4 py-4 text-center">
      {isSending ? <Loader2 className="h-8 w-8 animate-spin text-primary" /> : null}
      {isSending ? (
        <p className="text-sm text-muted-foreground">{t("auth.forgotPassword.sendingOtp")}</p>
      ) : null}
      {!isSending && hasError ? (
        <Button type="button" className={authPrimaryButtonClassName} onClick={onRetry}>
          {t("auth.forgotPassword.retrySendOtp")}
        </Button>
      ) : null}
    </div>
  );
}

function resolveHeaderCopy(t, isPasswordCreation, step) {
  const isPasswordStep = step === PASSWORD_RECOVERY_STEP.PASSWORD;
  if (isPasswordCreation) {
    return {
      title: t("auth.forgotPassword.createTitle"),
      description: isPasswordStep
        ? t("auth.forgotPassword.createPasswordDescription")
        : t("auth.forgotPassword.createDescription"),
    };
  }
  return {
    title: t("auth.forgotPassword.title"),
    description: isPasswordStep
      ? t("auth.forgotPassword.resetPasswordDescription")
      : t("auth.forgotPassword.description"),
  };
}

export function PasswordRecoveryForm({ isPasswordCreation = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email") || "";
  const isOtpVerified = searchParams.get("otpVerified") === "1";
  const hasVerifiedEmail = isOtpVerified && Boolean(email);

  const [step, setStep] = useState(
    hasVerifiedEmail ? PASSWORD_RECOVERY_STEP.PASSWORD : PASSWORD_RECOVERY_STEP.EMAIL,
  );
  const [serverError, setServerError] = useState("");
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const autoSendStartedRef = useRef(false);

  const sendOtpAndContinue = useCallback(
    async (targetEmail) => {
      setIsSendingOtp(true);
      setServerError("");
      const { error } = await safeApiCall(() => sendPasswordResetOtp(targetEmail));
      setIsSendingOtp(false);

      if (error) {
        setServerError(resolveAuthMessage(error.message, t, "auth.forgotPassword.sendOtpFailed"));
        return;
      }

      toast.success(t("auth.forgotPassword.otpSent"));
      navigate(buildResetOtpPath({ email: targetEmail, isPasswordCreation }));
    },
    [isPasswordCreation, navigate, t],
  );

  const shouldAutoSendOtp = isPasswordCreation && Boolean(email) && !isOtpVerified;

  useEffect(() => {
    if (!shouldAutoSendOtp || autoSendStartedRef.current) return;
    autoSendStartedRef.current = true;
    sendOtpAndContinue(email);
  }, [shouldAutoSendOtp, email, sendOtpAndContinue]);

  const handleResetPassword = async (password) => {
    setIsSaving(true);
    setServerError("");
    const { error } = await safeApiCall(() => resetPassword(email, password));

    if (error) {
      setIsSaving(false);
      setServerError(resolveAuthMessage(error.message, t, "auth.forgotPassword.resetFailed"));
      return;
    }

    toast.success(
      t(isPasswordCreation ? "auth.forgotPassword.createSuccess" : "auth.forgotPassword.resetSuccess"),
    );

    const loginResult = await dispatch(loginUserAction({ data: { email, password } }));
    setIsSaving(false);

    const continuation = resolveLoginContinuation(loginResult, email);
    if (continuation) {
      navigate(continuation.path, { replace: true, state: continuation.state });
      return;
    }

    if (loginResult.success) {
      navigate(resolvePostLoginPath(loginResult.data), { replace: true });
      return;
    }

    setServerError(resolveAuthMessage(loginResult.error, t, "auth.forgotPassword.autoLoginFailed"));
  };

  const header = resolveHeaderCopy(t, isPasswordCreation, step);
  const stepLabels = [
    t("auth.forgotPassword.stepEmail"),
    t("auth.forgotPassword.stepVerify"),
    t("auth.forgotPassword.stepPassword"),
  ];

  const renderStep = () => {
    if (step === PASSWORD_RECOVERY_STEP.PASSWORD) {
      return (
        <NewPasswordStep
          isCreatingPassword={isPasswordCreation}
          isSaving={isSaving}
          onSubmit={handleResetPassword}
          onBack={() => navigate(buildResetOtpPath({ email, isPasswordCreation }))}
        />
      );
    }

    if (isPasswordCreation && email) {
      return (
        <AutoSendOtpStatus
          isSending={isSendingOtp}
          hasError={Boolean(serverError)}
          onRetry={() => sendOtpAndContinue(email)}
        />
      );
    }

    return (
      <div className="space-y-5">
        <EmailRecoveryStep
          initialEmail={email}
          isSending={isSendingOtp}
          onSubmit={sendOtpAndContinue}
        />
        <Button
          type="button"
          variant="link"
          className="h-auto w-full gap-1.5 p-0 text-sm font-normal text-muted-foreground hover:text-primary"
          onClick={() => navigate("/login")}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t("auth.forgotPassword.backToLogin")}
        </Button>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <AuthFormHeader icon={KeyRound} title={header.title} description={header.description} />
      <AuthStepIndicator steps={stepLabels} currentStep={step} />

      {serverError ? (
        <Alert variant="destructive" className={authAlertClassName}>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="m-0">{serverError}</AlertDescription>
        </Alert>
      ) : null}

      {renderStep()}
    </div>
  );
}

export default PasswordRecoveryForm;
