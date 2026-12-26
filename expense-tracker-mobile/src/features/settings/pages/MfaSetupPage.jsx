import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { PageContainer } from "@/shared/components/layout/PageContainer";
import { AppButton } from "@/shared/components/form/AppButton";
import { LoadingSpinner } from "@/shared/components/feedback/LoadingSpinner";
import { Alert, AlertDescription } from "@/shared/components/app-shadcn";
import { toast } from "@/shared/components/overlay/AppToast";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { getProfileAction } from "@/redux/auth/auth.actions";
import { safeApiCall } from "@/shared/utils/network/safeApiCall";
import { AuthStepIndicator } from "@/features/auth/components/common/AuthStepIndicator";
import { useMfaStatus } from "../mfa/hooks/useMfaStatus";
import { MFA_SETUP_STEP, useMfaSetupFlow } from "../mfa/hooks/useMfaSetupFlow";
import { disableMfa, regenerateBackupCodes } from "../mfa/services/mfaService";
import { MfaIntroCard } from "../mfa/components/MfaIntroCard";
import { MfaScanStep } from "../mfa/components/MfaScanStep";
import { MfaVerifyStep } from "../mfa/components/MfaVerifyStep";
import { MfaBackupCodesPanel } from "../mfa/components/MfaBackupCodesPanel";
import { MfaEnabledPanel } from "../mfa/components/MfaEnabledPanel";
import { MfaDisableDialog } from "../mfa/components/MfaDisableDialog";
import { MfaRegenerateDialog } from "../mfa/components/MfaRegenerateDialog";

const SETUP_STEP_LABEL_KEYS = ["mfaSetup.steps.scanQr", "mfaSetup.steps.verifyCode", "mfaSetup.steps.saveBackup"];

export function MfaSetupPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { t } = useLanguage();
  const accountEmail = useSelector((state) => state.auth?.user?.email || "");
  const { status, isLoading, loadError, refresh } = useMfaStatus();
  const setupFlow = useMfaSetupFlow({ onEnabled: () => refreshProfile() });

  const [isDisableOpen, setIsDisableOpen] = useState(false);
  const [isDisabling, setIsDisabling] = useState(false);
  const [disableError, setDisableError] = useState("");
  const [isRegenerateOpen, setIsRegenerateOpen] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [regenerateError, setRegenerateError] = useState("");
  const [regeneratedCodes, setRegeneratedCodes] = useState([]);

  function refreshProfile() {
    dispatch(getProfileAction());
  }

  const finishSetup = async () => {
    setupFlow.finishSetup();
    await refresh();
    navigate("/settings");
  };

  const handleDisable = async ({ useOtp, code }) => {
    setIsDisabling(true);
    setDisableError("");
    const { error } = await safeApiCall(() => disableMfa({ useOtp, code }));
    setIsDisabling(false);
    if (error) {
      setDisableError(error.message);
      return;
    }
    toast.success(t("mfaSetup.disabledSuccess"));
    setIsDisableOpen(false);
    refreshProfile();
    await refresh();
  };

  const handleRegenerate = async (otp) => {
    setIsRegenerating(true);
    setRegenerateError("");
    const { data, error } = await safeApiCall(() => regenerateBackupCodes(otp));
    setIsRegenerating(false);
    if (error) {
      setRegenerateError(error.message);
      return;
    }
    setRegeneratedCodes(data.backupCodes);
    toast.success(t("mfaSetup.regenerateSuccess"));
  };

  const closeRegenerate = (open) => {
    setIsRegenerateOpen(open);
    if (!open) {
      setRegeneratedCodes([]);
      setRegenerateError("");
    }
  };

  const renderSetupBody = () => {
    if (setupFlow.step === MFA_SETUP_STEP.SCAN) {
      return (
        <MfaScanStep
          setupData={setupFlow.setupData}
          accountEmail={accountEmail}
          onContinue={() => setupFlow.goToStep(MFA_SETUP_STEP.VERIFY)}
        />
      );
    }
    if (setupFlow.step === MFA_SETUP_STEP.VERIFY) {
      return (
        <MfaVerifyStep
          isWorking={setupFlow.isWorking}
          serverError={setupFlow.serverError}
          onBack={() => setupFlow.goToStep(MFA_SETUP_STEP.SCAN)}
          onVerify={(code) => setupFlow.verifyAndEnable(code)}
        />
      );
    }
    return (
      <MfaBackupCodesPanel
        codes={setupFlow.backupCodes}
        accountEmail={accountEmail}
        onDone={finishSetup}
        doneLabel={t("mfaSetup.done")}
      />
    );
  };

  const renderPanel = () => {
    if (isLoading) return <LoadingSpinner size="lg" className="my-16" />;
    if (loadError && !status) {
      return (
        <Alert variant="destructive">
          <AlertDescription className="m-0">{loadError}</AlertDescription>
        </Alert>
      );
    }
    if (status?.mfaEnabled) {
      return (
        <MfaEnabledPanel
          status={status}
          onRegenerate={() => setIsRegenerateOpen(true)}
          onDisable={() => setIsDisableOpen(true)}
        />
      );
    }
    if (setupFlow.isSetupActive) {
      return (
        <div className="space-y-6">
          <AuthStepIndicator steps={SETUP_STEP_LABEL_KEYS.map((key) => t(key))} currentStep={setupFlow.step + 1} />
          {renderSetupBody()}
        </div>
      );
    }
    return (
      <MfaIntroCard
        isStarting={setupFlow.isWorking}
        onStart={async () => {
          const result = await setupFlow.startSetup();
          if (!result.success) toast.error(t("mfaSetup.errors.startSetup"));
        }}
      />
    );
  };

  return (
    <PageContainer maxWidth="md">
      <div className="flex items-center gap-3 pb-4">
        <AppButton variant="ghost" size="icon" fullWidth={false} onClick={() => navigate(-1)} aria-label={t("mfaSetup.back")}>
          <ArrowLeft className="h-5 w-5" />
        </AppButton>
        <div className="min-w-0">
          <h1 className="flex items-center gap-2 text-xl font-bold">
            <ShieldCheck className="h-5 w-5 text-primary" />
            {t("mfaSetup.title")}
          </h1>
          <p className="text-sm text-muted-foreground">{t("mfaSetup.subtitle")}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm md:p-6">{renderPanel()}</div>

      <MfaDisableDialog
        open={isDisableOpen}
        onOpenChange={setIsDisableOpen}
        isWorking={isDisabling}
        serverError={disableError}
        onSubmit={handleDisable}
      />

      <MfaRegenerateDialog
        open={isRegenerateOpen}
        onOpenChange={closeRegenerate}
        accountEmail={accountEmail}
        isWorking={isRegenerating}
        serverError={regenerateError}
        newCodes={regeneratedCodes}
        onSubmit={handleRegenerate}
      />
    </PageContainer>
  );
}

export default MfaSetupPage;
