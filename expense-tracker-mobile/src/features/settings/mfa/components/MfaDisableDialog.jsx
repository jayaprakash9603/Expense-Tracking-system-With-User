import React, { useState } from "react";
import { AppDialog } from "@/shared/components/overlay/AppDialog";
import { AppButton } from "@/shared/components/form/AppButton";
import { Alert, AlertDescription, Button, Input } from "@/shared/components/app-shadcn";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { OTP_LENGTH } from "@/features/auth/constants/authFlow";
import { TotpCodeInput } from "@/features/auth/components/common/TotpCodeInput";
import { MfaNotice } from "./MfaNotice";

const METHOD = Object.freeze({ AUTHENTICATOR: "authenticator", PASSWORD: "password" });

export function MfaDisableDialog({ open, onOpenChange, isWorking, serverError, onSubmit }) {
  const { t } = useLanguage();
  const [method, setMethod] = useState(METHOD.AUTHENTICATOR);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");

  const useAuthenticator = method === METHOD.AUTHENTICATOR;
  const isSubmitDisabled = useAuthenticator ? otp.length !== OTP_LENGTH : !password;

  const submit = () => {
    onSubmit({ useOtp: useAuthenticator, code: useAuthenticator ? otp : password });
  };

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("mfaSetup.disableTitle")}
      description={t("mfaSetup.disableDescription")}
      footer={
        <div className="flex w-full gap-3">
          <Button type="button" variant="outline" className="flex-1" onClick={() => onOpenChange(false)} disabled={isWorking}>
            {t("mfaSetup.cancel")}
          </Button>
          <AppButton
            type="button"
            intent="destructive"
            className="flex-1"
            isLoading={isWorking}
            disabled={isSubmitDisabled}
            onClick={submit}
          >
            {t("mfaSetup.disable")}
          </AppButton>
        </div>
      }
    >
      <div className="space-y-4">
        <MfaNotice title={t("mfaSetup.reminderTitle")} tone="warning">
          {t("mfaSetup.reminderDescription")}
        </MfaNotice>

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant={useAuthenticator ? "default" : "outline"}
            onClick={() => setMethod(METHOD.AUTHENTICATOR)}
          >
            {t("mfaSetup.useAuthenticatorCode")}
          </Button>
          <Button
            type="button"
            variant={useAuthenticator ? "outline" : "default"}
            onClick={() => setMethod(METHOD.PASSWORD)}
          >
            {t("mfaSetup.usePassword")}
          </Button>
        </div>

        {useAuthenticator ? (
          <div className="space-y-2">
            <p className="text-center text-sm text-muted-foreground">{t("mfaSetup.authenticatorCode")}</p>
            <TotpCodeInput value={otp} onChange={setOtp} disabled={isWorking} />
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">{t("mfaSetup.password")}</p>
            <Input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={isWorking}
            />
          </div>
        )}

        {serverError ? (
          <Alert variant="destructive">
            <AlertDescription className="m-0">{serverError}</AlertDescription>
          </Alert>
        ) : null}
      </div>
    </AppDialog>
  );
}

export default MfaDisableDialog;
