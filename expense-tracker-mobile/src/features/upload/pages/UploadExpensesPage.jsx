import { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "@/shared/components/overlay/AppToast";

import { UploadActionBar } from "@/features/upload/components/common/UploadActionBar";
import { UploadEmptyState } from "@/features/upload/components/common/UploadEmptyState";
import { UploadFileDialog } from "@/features/upload/components/common/UploadFileDialog";
import { UploadPageHeader } from "@/features/upload/components/common/UploadPageHeader";
import { UploadStatusMessage } from "@/features/upload/components/common/UploadStatusMessage";
import { ExpensePreview } from "@/features/upload/components/preview/ExpensePreview";
import { UPLOAD_BUTTON_CLASSES, getUploadListPath } from "@/features/upload/config/uploadModes";
import { useExpenseUploadFlow } from "@/features/upload/hooks/upload/useExpenseUploadFlow";
import { PercentageLoader } from "@/shared/components/feedback/PercentageLoader";
import { PageContainer } from "@/shared/components/layout/PageContainer";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export default function UploadExpensesPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { friendId = "" } = useParams();
  const flow = useExpenseUploadFlow({ targetId: friendId });
  const { excel, entries, save, cancel, progress, isSaving } = flow;
  const title = t("upload.modes.expenses");
  const listPath = getUploadListPath("expenses", friendId);

  const handleSave = useCallback(async () => {
    const result = await save();
    if (result.success) {
      toast.success(t("upload.status.savedExpenses"));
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
        {entries.length > 0 ? (
          <>
            <ExpensePreview
              paging={flow.paging}
              search={flow.search}
              onSearchChange={flow.changeSearch}
              onUpdateEntry={flow.updateEntry}
              onDeleteEntry={flow.deleteEntry}
              onDuplicateEntry={flow.duplicateEntry}
            />
            <UploadActionBar onCancel={cancel} onSave={handleSave} isSaving={isSaving} />
          </>
        ) : (
          <UploadEmptyState
            label={title}
            buttonClassName={UPLOAD_BUTTON_CLASSES.expenses}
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
          message={t("upload.status.savingExpenses")}
          detail={t("upload.status.itemsSaved", { processed: progress.processed, total: progress.total })}
        />
      ) : null}
    </PageContainer>
  );
}
