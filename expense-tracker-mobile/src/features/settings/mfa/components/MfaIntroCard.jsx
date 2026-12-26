import React from "react";
import { KeyRound, Info, QrCode } from "lucide-react";
import { AppButton } from "@/shared/components/form/AppButton";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { MfaNotice } from "./MfaNotice";

export function MfaIntroCard({ isStarting, onStart }) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col items-center gap-5 py-4 text-center">
      <QrCode className="h-20 w-20 text-primary" />
      <div className="space-y-2">
        <h2 className="text-xl font-bold">{t("mfaSetup.setUpTitle")}</h2>
        <p className="mx-auto max-w-md text-sm text-muted-foreground">
          {t("mfaSetup.setUpDescription")}
        </p>
      </div>
      <MfaNotice icon={Info} title={t("mfaSetup.priorityNote")} tone="info">
        {t("mfaSetup.priorityNoteDescription")}
      </MfaNotice>
      <AppButton
        intent="primary"
        fullWidth={false}
        density="spacious"
        isLoading={isStarting}
        onClick={onStart}
        className="min-w-[12.5rem] gap-2"
      >
        {!isStarting ? <KeyRound className="h-4 w-4" /> : null}
        {isStarting ? t("mfaSetup.settingUp") : t("mfaSetup.getStarted")}
      </AppButton>
    </div>
  );
}

export default MfaIntroCard;
