import { UploadStatusMessage } from "@/features/upload/components/common/UploadStatusMessage";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export function BillImportProgress({ progress, isSaving }) {
  const { t } = useLanguage();

  if (isSaving) {
    const percent = Math.round(progress.percent);
    return (
      <div className="flex flex-col gap-2 rounded-md border border-border bg-card p-3">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-medium text-foreground">{t("upload.status.savingBills")}</span>
          <span className="tabular-nums text-muted-foreground">{percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="h-2 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="text-xs tabular-nums text-muted-foreground">
          {t("upload.status.processedCount", { processed: progress.processed, total: progress.total })}
        </p>
      </div>
    );
  }

  if (progress.status === "COMPLETED") {
    return <UploadStatusMessage tone="success" message={t("upload.status.savedBills")} />;
  }
  if (progress.status === "FAILED") {
    return <UploadStatusMessage tone="error" message={progress.message || t("upload.status.saveFailed")} />;
  }
  return null;
}
