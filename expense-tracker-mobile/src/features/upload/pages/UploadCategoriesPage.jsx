import { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "@/shared/components/overlay/AppToast";

import { UploadActionBar } from "@/features/upload/components/common/UploadActionBar";
import { UploadEmptyState } from "@/features/upload/components/common/UploadEmptyState";
import { UploadFileDialog } from "@/features/upload/components/common/UploadFileDialog";
import { UploadPageHeader } from "@/features/upload/components/common/UploadPageHeader";
import { UploadStatusMessage } from "@/features/upload/components/common/UploadStatusMessage";
import { CategoryPreview } from "@/features/upload/components/preview/CategoryPreview";
import { UPLOAD_BUTTON_CLASSES, getUploadListPath } from "@/features/upload/config/uploadModes";
import { useCategoryUploadFlow } from "@/features/upload/hooks/upload/useCategoryUploadFlow";
import { PulseLoader } from "@/shared/components/feedback/PulseLoader";
import { PageContainer } from "@/shared/components/layout/PageContainer";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export default function UploadCategoriesPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { friendId = "" } = useParams();
  const flow = useCategoryUploadFlow({ targetId: friendId });
  const { excel, rows, save, cancel, isSaving } = flow;
  const title = t("upload.modes.categories");
  const listPath = getUploadListPath("categories", friendId);

  const handleSave = useCallback(async () => {
    const result = await save();
    if (result.success) {
      toast.success(t("upload.status.savedCategories"));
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
        {rows.length > 0 ? (
          <>
            <CategoryPreview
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
            buttonClassName={UPLOAD_BUTTON_CLASSES.categories}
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
      {isSaving ? <PulseLoader message={t("upload.status.savingCategories")} /> : null}
    </PageContainer>
  );
}
