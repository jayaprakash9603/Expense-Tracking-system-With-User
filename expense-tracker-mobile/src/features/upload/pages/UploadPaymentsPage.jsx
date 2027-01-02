import { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "@/shared/components/overlay/AppToast";

import { UploadActionBar } from "@/features/upload/components/common/UploadActionBar";
import { UploadEmptyState } from "@/features/upload/components/common/UploadEmptyState";
import { UploadFileDialog } from "@/features/upload/components/common/UploadFileDialog";
import { UploadPageHeader } from "@/features/upload/components/common/UploadPageHeader";
import { UploadStatusMessage } from "@/features/upload/components/common/UploadStatusMessage";
import { PaymentPreview } from "@/features/upload/components/preview/PaymentPreview";
import { UPLOAD_BUTTON_CLASSES, getUploadListPath } from "@/features/upload/config/uploadModes";
import { usePaymentUploadFlow } from "@/features/upload/hooks/upload/usePaymentUploadFlow";
import { PercentageLoader } from "@/shared/components/feedback/PercentageLoader";
import { PageContainer } from "@/shared/components/layout/PageContainer";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export default function UploadPaymentsPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { friendId = "" } = useParams();
  const flow = usePaymentUploadFlow({ targetId: friendId });
  const { excel, rows, save, cancel, progress, isSaving, skippedRows } = flow;
  const title = t("upload.modes.payments");
  const listPath = getUploadListPath("payments", friendId);

  const handleSave = useCallback(async () => {
    const result = await save();
    if (result.success) {
      if (result.skipped > 0) {
        toast.success(
          t("upload.status.savedWithSkipped", { saved: result.saved, skipped: result.skipped }),
        );
      } else {
        toast.success(t("upload.status.savedPayments"));
      }
      navigate(listPath);
      return;
    }
    toast.error(result.message || t("upload.status.saveFailed"));
  }, [save, navigate, listPath, t]);

  return (
    <PageContainer padding="compact">
      <div className="flex flex-1 flex-col gap-4">
        <UploadPageHeader title={title} onBack={() => navigate(listPath)} />
        <UploadStatusMessage tone="error" message={excel.uploadError} />
        {rows.length > 0 && skippedRows > 0 ? (
          <UploadStatusMessage
            tone="warning"
            message={t("upload.status.rowsSkipped", { count: skippedRows })}
          />
        ) : null}
        {rows.length > 0 ? (
          <>
            <PaymentPreview
              paging={flow.paging}
              search={flow.search}
              onSearchChange={flow.changeSearch}
              onUpdateRow={flow.updateRow}
              onDeleteRow={flow.deleteRow}
            />
            <UploadActionBar onCancel={cancel} onSave={handleSave} isSaving={isSaving} />
          </>
        ) : (
          <UploadEmptyState
            label={title}
            buttonClassName={UPLOAD_BUTTON_CLASSES.payments}
            onUpload={excel.openDialog}
          />
        )}
      </div>
      <UploadFileDialog
        open={excel.isDialogOpen}
        title={title}
        file={excel.file}
        error={excel.fileError}
        onClose={excel.closeDialog}
        onChooseFile={excel.chooseFile}
        onRemoveFile={excel.removeFile}
        isProcessing={excel.isProcessing}
        progress={excel.progress}
        onSubmit={excel.submit}
      />
      {isSaving ? (
        <PercentageLoader
          percentage={progress.percent}
          message={t("upload.status.savingPayments")}
          detail={t("upload.status.itemsSaved", {
            processed: progress.processed,
            total: progress.total,
          })}
        />
      ) : null}
    </PageContainer>
  );
}
