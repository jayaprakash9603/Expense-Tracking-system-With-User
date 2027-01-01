import React, { useState } from "react";
import { AppDialog } from "@/shared/components/overlay/AppDialog";
import { AppButton } from "@/shared/components/form/AppButton";
import { Alert, AlertDescription, Button } from "@/shared/components/app-shadcn";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { OTP_LENGTH } from "@/features/auth/constants/authFlow";
import { TotpCodeInput } from "@/features/auth/components/common/TotpCodeInput";
import { MfaNotice } from "./MfaNotice";
import { MfaBackupCodesPanel } from "./MfaBackupCodesPanel";

export function MfaRegenerateDialog({ open, onOpenChange, accountEmail, isWorking, serverError, newCodes, onSubmit }) {
  const { t } = useLanguage();
  const [otp, setOtp] = useState("");
  const hasNewCodes = newCodes.length > 0;

  const close = () => {
    setOtp("");
    onOpenChange(false);
  };

  return (
    <AppDialog
      open={open}
      onOpenChange={(nextOpen) => (nextOpen ? onOpenChange(true) : close())}
      title={t("mfaSetup.regenerateTitle")}
      footer={
        hasNewCodes ? null : (
          <div className="flex w-full gap-3">
            <Button type="button" variant="outline" className="flex-1" onClick={close} disabled={isWorking}>
              {t("mfaSetup.cancel")}
            </Button>
            <AppButton
              type="button"
              className="flex-1"
              isLoading={isWorking}
              disabled={otp.length !== OTP_LENGTH}
              onClick={() => onSubmit(otp)}
            >
              {t("mfaSetup.regenerate")}
            </AppButton>
          </div>
        )
      }
    >
      {hasNewCodes ? (
        <MfaBackupCodesPanel codes={newCodes} accountEmail={accountEmail} onDone={close} doneLabel={t("mfaSetup.done")} />
      ) : (
        <div className="space-y-4">
          <MfaNotice title={t("mfaSetup.backupCodesTitle")} tone="warning">
            {t("mfaSetup.regenerateWarning")}
          </MfaNotice>
          <TotpCodeInput value={otp} onChange={setOtp} disabled={isWorking} />
          {serverError ? (
            <Alert variant="destructive">
              <AlertDescription className="m-0">{serverError}</AlertDescription>
            </Alert>
          ) : null}
        </div>
      )}
    </AppDialog>
  );
}

export default MfaRegenerateDialog;
