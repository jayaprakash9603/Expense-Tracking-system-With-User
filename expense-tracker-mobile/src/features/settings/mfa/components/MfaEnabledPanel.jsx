import React from "react";
import { CheckCircle2, KeyRound, RefreshCw, ShieldOff } from "lucide-react";
import { Badge, Button } from "@/shared/components/app-shadcn";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export function MfaEnabledPanel({ status, onRegenerate, onDisable }) {
  const { t } = useLanguage();
  const remainingCodes = status?.remainingBackupCodes ?? 0;
  const isPrimaryAuth = status?.activePriority === "MFA";

  return (
    <div className="flex flex-col items-center gap-5 py-4 text-center">
      <CheckCircle2 className="h-16 w-16 text-emerald-500" />
      <div className="space-y-2">
        <h2 className="text-xl font-bold">{t("mfaSetup.enabledTitle")}</h2>
        <p className="mx-auto max-w-md text-sm text-muted-foreground">{t("mfaSetup.enabledDescription")}</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge variant={remainingCodes > 3 ? "default" : "secondary"}>
          {t("mfaSetup.backupCodesRemaining").replace("{{count}}", String(remainingCodes))}
        </Badge>
        {isPrimaryAuth ? (
          <Badge variant="outline" className="gap-1">
            <KeyRound className="h-3 w-3" />
            {t("mfaSetup.primaryAuth")}
          </Badge>
        ) : null}
      </div>

      <div className="flex w-full flex-col gap-3 border-t border-border pt-5 sm:flex-row">
        <Button type="button" variant="outline" className="h-11 flex-1 gap-2 rounded-xl" onClick={onRegenerate}>
          <RefreshCw className="h-4 w-4" />
          {t("mfaSetup.regenerate")}
        </Button>
        <Button type="button" variant="destructive" className="h-11 flex-1 gap-2 rounded-xl" onClick={onDisable}>
          <ShieldOff className="h-4 w-4" />
          {t("mfaSetup.disable")}
        </Button>
      </div>
    </div>
  );
}

export default MfaEnabledPanel;
