import React, { useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { Button } from "@/shared/components/app-shadcn";
import { toast } from "@/shared/components/overlay/AppToast";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { MfaNotice } from "./MfaNotice";
import { copyText } from "../utils/clipboard";
import { buildBackupCodesText, downloadBackupCodesFile } from "../utils/backupCodesFile";

export function MfaBackupCodesPanel({ codes, accountEmail, onDone, doneLabel }) {
  const { t } = useLanguage();
  const [isCopied, setIsCopied] = useState(false);

  const copyCodes = async () => {
    await copyText(codes.join("\n"));
    setIsCopied(true);
    toast.success(t("mfaSetup.copiedToClipboard"));
    setTimeout(() => setIsCopied(false), 2000);
  };

  const downloadCodes = () => {
    downloadBackupCodesFile(
      buildBackupCodesText({ codes, accountEmail, generatedAt: new Date() }),
    );
    toast.success(t("mfaSetup.backupCodesDownloaded"));
  };

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      {onDone ? (
        <>
          <Check className="h-12 w-12 text-emerald-500" />
          <h3 className="text-base font-semibold">{t("mfaSetup.successTitle")}</h3>
        </>
      ) : null}

      <MfaNotice title={t("mfaSetup.backupCodesTitle")} tone="warning" className="w-full">
        {t("mfaSetup.backupCodesWarning")}
      </MfaNotice>

      <div className="grid w-full grid-cols-2 gap-2 rounded-xl border border-border bg-muted/50 p-3">
        {codes.map((code) => (
          <span key={code} className="rounded-md bg-background px-2 py-1 font-mono text-sm">
            {code}
          </span>
        ))}
      </div>

      <div className="flex w-full gap-3">
        <Button type="button" variant="outline" className="h-10 flex-1 gap-2" onClick={copyCodes}>
          {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {isCopied ? t("mfaSetup.copied") : t("mfaSetup.copyCodes")}
        </Button>
        <Button type="button" variant="outline" className="h-10 flex-1 gap-2" onClick={downloadCodes}>
          <Download className="h-4 w-4" />
          {t("mfaSetup.download")}
        </Button>
      </div>

      {onDone ? (
        <Button type="button" className="h-11 min-w-[12.5rem] rounded-xl" onClick={onDone}>
          {doneLabel || t("mfaSetup.done")}
        </Button>
      ) : null}
    </div>
  );
}

export default MfaBackupCodesPanel;
