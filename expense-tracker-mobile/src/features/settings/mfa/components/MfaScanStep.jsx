import React, { useState } from "react";
import { Check, Copy, Info } from "lucide-react";
import { AppButton } from "@/shared/components/form/AppButton";
import { Button, Separator } from "@/shared/components/app-shadcn";
import { toast } from "@/shared/components/overlay/AppToast";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { MfaNotice } from "./MfaNotice";
import { copyText } from "../utils/clipboard";

export function MfaScanStep({ setupData, accountEmail, onContinue }) {
  const { t } = useLanguage();
  const [isSecretCopied, setIsSecretCopied] = useState(false);

  const copySecret = async () => {
    await copyText(setupData.secret);
    setIsSecretCopied(true);
    toast.success(t("mfaSetup.copiedToClipboard"));
    setTimeout(() => setIsSecretCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="space-y-1">
        <h3 className="text-base font-semibold">{t("mfaSetup.scanTitle")}</h3>
        <p className="text-sm text-muted-foreground">{t("mfaSetup.scanDescription")}</p>
      </div>

      <MfaNotice icon={Info} title={t("mfaSetup.beforeYouScanTitle")} tone="info" className="w-full">
        {t("mfaSetup.beforeYouScanDescription")}
      </MfaNotice>

      {setupData.qrCodeDataUri ? (
        <div className="rounded-2xl bg-white p-3 shadow-sm">
          <img src={setupData.qrCodeDataUri} alt={t("mfaSetup.qrAlt")} className="h-40 w-40" />
        </div>
      ) : null}

      <div className="flex w-full items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-xs text-muted-foreground">{t("mfaSetup.orEnterManually")}</span>
        <Separator className="flex-1" />
      </div>

      <div className="space-y-1 text-xs text-muted-foreground">
        <p>{`${t("mfaSetup.account")}: ${accountEmail}`}</p>
        <p>{`${t("mfaSetup.issuer")}: ${setupData.issuer}`}</p>
      </div>

      <div className="flex items-center justify-center gap-2">
        <code className="break-all rounded-md bg-muted px-2 py-1 font-mono text-xs tracking-widest">
          {setupData.secret}
        </code>
        <Button type="button" variant="ghost" size="icon" aria-label={t("mfaSetup.copySecret")} onClick={copySecret}>
          {isSecretCopied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
        </Button>
      </div>

      <AppButton fullWidth={false} density="spacious" className="min-w-[12.5rem]" onClick={onContinue}>
        {t("mfaSetup.continue")}
      </AppButton>
    </div>
  );
}

export default MfaScanStep;
