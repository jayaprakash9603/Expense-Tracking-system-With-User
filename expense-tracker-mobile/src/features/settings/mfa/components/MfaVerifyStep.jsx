import React, { useState } from "react";
import { Check } from "lucide-react";
import { AppButton } from "@/shared/components/form/AppButton";
import { Alert, AlertDescription, Button } from "@/shared/components/app-shadcn";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { OTP_LENGTH } from "@/features/auth/constants/authFlow";
import { TotpCodeInput } from "@/features/auth/components/common/TotpCodeInput";

export function MfaVerifyStep({ isWorking, serverError, onBack, onVerify }) {
  const { t } = useLanguage();
  const [code, setCode] = useState("");
  const isCodeComplete = code.length === OTP_LENGTH;

  const submit = () => {
    if (isCodeComplete) onVerify(code);
  };

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="space-y-1">
        <h3 className="text-base font-semibold">{t("mfaSetup.verifyTitle")}</h3>
        <p className="text-sm text-muted-foreground">{t("mfaSetup.verifyDescription")}</p>
      </div>

      {serverError ? (
        <Alert variant="destructive" className="text-left">
          <AlertDescription className="m-0">{serverError}</AlertDescription>
        </Alert>
      ) : null}

      <TotpCodeInput value={code} onChange={setCode} onComplete={onVerify} disabled={isWorking} autoFocus />

      <p className="text-xs text-muted-foreground">{t("mfaSetup.codeRefreshNote")}</p>

      <div className="flex w-full gap-3">
        <Button type="button" variant="outline" className="h-11 flex-1 rounded-xl" onClick={onBack} disabled={isWorking}>
          {t("mfaSetup.back")}
        </Button>
        <AppButton
          type="button"
          className="h-11 flex-1 rounded-xl"
          isLoading={isWorking}
          disabled={!isCodeComplete}
          onClick={submit}
        >
          {!isWorking ? <Check className="h-4 w-4" /> : null}
          {isWorking ? t("mfaSetup.verifying") : t("mfaSetup.verifyAndEnable")}
        </AppButton>
      </div>
    </div>
  );
}

export default MfaVerifyStep;
