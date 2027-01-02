import { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "@/shared/components/overlay/AppToast";

import { BillImportControls } from "@/features/upload/components/bills/BillImportControls";
import { BillImportPreview } from "@/features/upload/components/bills/BillImportPreview";
import { BillImportProgress } from "@/features/upload/components/bills/BillImportProgress";
import { UploadPageHeader } from "@/features/upload/components/common/UploadPageHeader";
import { UploadStatusMessage } from "@/features/upload/components/common/UploadStatusMessage";
import { getUploadListPath } from "@/features/upload/config/uploadModes";
import { useBillImportFlow } from "@/features/upload/hooks/upload/useBillImportFlow";
import { AppButton } from "@/shared/components/form/AppButton";
import { PageContainer } from "@/shared/components/layout/PageContainer";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

const FEEDBACK_TONE = { loading: "loading", success: "success", error: "error" };

export default function UploadBillsPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { friendId = "" } = useParams();
  const flow = useBillImportFlow({ targetId: friendId });
  const { bills, save, isSaving, feedback } = flow;
  const listPath = getUploadListPath("bills", friendId);

  const handleSave = useCallback(async () => {
    const result = await save();
    if (result.success) {
      toast.success(t("upload.status.savedBills"));
      return;
    }
    toast.error(result.message || t("upload.status.saveFailed"));
  }, [save, t]);

  return (
    <PageContainer padding="compact">
      <div className="flex flex-1 flex-col gap-4">
        <UploadPageHeader title={t("upload.modes.bills")} onBack={() => navigate(listPath)} />
        <BillImportControls
          file={flow.file}
          fileError={flow.fileError}
          isUploading={flow.isUploading}
          onChooseFile={flow.chooseFile}
          onRemoveFile={flow.removeFile}
          onUpload={flow.uploadPreview}
          onReset={flow.resetAll}
        />
        <UploadStatusMessage tone={FEEDBACK_TONE[feedback.status] ?? "error"} message={feedback.message} />
        {bills.length > 0 ? (
          <BillImportPreview
            paging={flow.paging}
            categories={flow.categories}
            totalAmount={flow.totalAmount}
            search={flow.search}
            onSearchChange={flow.changeSearch}
            category={flow.category}
            onCategoryChange={flow.changeCategory}
            sortKey={flow.sortKey}
            onSortChange={flow.changeSort}
          />
        ) : null}
        <BillImportProgress progress={flow.progress} isSaving={isSaving} />
        {bills.length > 0 ? (
          <AppButton
            onClick={handleSave}
            isLoading={isSaving}
            disabled={isSaving}
            className="h-11 w-full bg-blue-600 text-white hover:bg-blue-700 md:w-auto md:self-end md:px-8"
          >
            {t("upload.actions.saveAll")}
          </AppButton>
        ) : null}
        <p className="text-xs leading-relaxed text-muted-foreground">
          <span className="font-medium text-foreground">{t("upload.bills.instructionsLabel")}</span>{" "}
          {t("upload.bills.instructions")}
        </p>
      </div>
    </PageContainer>
  );
}
