import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ShieldCheck, AlertCircle } from "lucide-react";
import { verifyTwoFactorOtpAction } from "@/redux/auth/auth.actions";
import { safeApiCall } from "@/shared/utils/network/safeApiCall";
import { toast } from "@/shared/components/overlay/AppToast";
import { Alert, AlertDescription, Button } from "@/shared/components/app-shadcn";
import { AppButton } from "@/shared/components/form/AppButton";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { OTP_FLOW_MODE, OTP_LENGTH, OTP_RESEND_SECONDS } from "../../constants/authFlow";
import { useResendCountdown } from "../../hooks/useResendCountdown";
import { formatCountdown } from "../../utils/formatCountdown";
import { buildPasswordStepPath } from "../../utils/authRoutes";
import { resolveAuthMessage } from "../../utils/resolveAuthMessage";
import { resolvePostLoginPath } from "../../utils/loginFlowNavigation";
import { resendLoginOtp, sendPasswordResetOtp, verifyPasswordResetOtp } from "../../services/authRecoveryService";
import { AuthFormHeader } from "../common/AuthFormHeader";
import { OtpCodeInput } from "../common/OtpCodeInput";
import { authAlertClassName } from "./authFormClasses";

const resendOtpRequest = (mode, email) =>
  mode === OTP_FLOW_MODE.RESET ? sendPasswordResetOtp(email) : resendLoginOtp(email);

const TIMEOUT_ERROR_CODE = "ECONNABORTED";

const resolveResendErrorMessage = (error, translate) => {
  if (error.raw?.code === TIMEOUT_ERROR_CODE) {
    return translate("auth.otp.resendTimedOut");
  }
  return resolveAuthMessage(error.message, translate, "auth.otp.resendFailed");
};

export function OtpVerificationForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const mode = (searchParams.get("mode") || OTP_FLOW_MODE.LOGIN).toLowerCase();
  const email = searchParams.get("email") || "";
  const isPasswordCreation = searchParams.get("isPasswordCreation") === "1";

  const [code, setCode] = useState("");
  const [serverError, setServerError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const { secondsLeft, isExpired, restart } = useResendCountdown(OTP_RESEND_SECONDS);

  const isCodeComplete = code.length === OTP_LENGTH;

  const verifyResetCode = async () => {
    const { error } = await safeApiCall(() => verifyPasswordResetOtp(email, code));
    if (error) {
      setServerError(resolveAuthMessage(error.message, t, "auth.otp.invalidCode"));
      return;
    }
    navigate(buildPasswordStepPath({ email, isPasswordCreation }), { replace: true });
  };

  const verifyLoginCode = async () => {
    const result = await dispatch(verifyTwoFactorOtpAction({ email, otp: code }));
    if (!result.success) {
      setServerError(resolveAuthMessage(result.error, t, "auth.otp.invalidCode"));
      return;
    }
    toast.success(t("auth.otp.loginSuccess"));
    navigate(resolvePostLoginPath(result.data), { replace: true });
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    if (!isCodeComplete) return;
    setIsVerifying(true);
    setServerError("");
    if (mode === OTP_FLOW_MODE.RESET) {
      await verifyResetCode();
    } else {
      await verifyLoginCode();
    }
    setIsVerifying(false);
  };

  const handleResend = async () => {
    setIsResending(true);
    setServerError("");
    const { error } = await safeApiCall(() => resendOtpRequest(mode, email));
    setIsResending(false);

    if (error) {
      toast.error(resolveResendErrorMessage(error, t));
      return;
    }

    setCode("");
    restart();
    toast.success(t("auth.otp.codeSent"));
  };

  if (!email) {
    return (
      <div className="space-y-5">
        <AuthFormHeader icon={ShieldCheck} title={t("auth.otp.title")} />
        <Alert variant="destructive" className={authAlertClassName}>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="m-0">{t("auth.otp.emailMissing")}</AlertDescription>
        </Alert>
        <Button type="button" variant="link" className="h-auto w-full p-0 text-sm font-normal text-primary" onClick={() => navigate("/login")}>
          {t("auth.otp.backToLogin")}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AuthFormHeader icon={ShieldCheck} title={t("auth.otp.title")} description={t("auth.otp.description")} />

      {isExpired ? null : (
        <p className="text-center text-sm font-semibold text-amber-500">
          {`${t("auth.otp.timeRemaining")} ${formatCountdown(secondsLeft)}`}
        </p>
      )}

      {serverError ? (
        <Alert variant="destructive" className={authAlertClassName}>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="m-0">{serverError}</AlertDescription>
        </Alert>
      ) : null}

      <form className="space-y-6" onSubmit={handleVerify} noValidate>
        <OtpCodeInput value={code} onChange={setCode} disabled={isVerifying} autoFocus />

        <div className="flex gap-3">
          <AppButton
            type="submit"
            isLoading={isVerifying}
            disabled={!isCodeComplete}
            className="h-11 flex-1 rounded-xl bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
          >
            {t("auth.otp.verifyButton")}
          </AppButton>

          <AppButton
            type="button"
            intent="secondary"
            isLoading={isResending}
            disabled={!isExpired}
            className="h-11 flex-1 rounded-xl bg-slate-200/70 font-semibold text-foreground hover:bg-slate-200"
            onClick={handleResend}
          >
            {isResending ? t("auth.otp.sendingCode") : t("auth.otp.resend")}
          </AppButton>
        </div>
      </form>

      <Button
        type="button"
        variant="link"
        className="h-auto w-full p-0 text-sm font-semibold text-primary"
        onClick={() => navigate("/login")}
      >
        {t("auth.otp.backToLogin")}
      </Button>
    </div>
  );
}

export default OtpVerificationForm;
