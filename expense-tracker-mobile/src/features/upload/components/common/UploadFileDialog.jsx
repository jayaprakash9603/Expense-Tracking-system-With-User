import { UploadDropzone } from "@/features/upload/components/common/UploadDropzone";
import { UploadProcessingPanel } from "@/features/upload/components/common/UploadProcessingPanel";
import { AppButton } from "@/shared/components/form/AppButton";
import { AppDialog } from "@/shared/components/overlay/AppDialog";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export function UploadFileDialog({
  open,
  title,
  file,
  error,
  isProcessing = false,
  progress = null,
  onClose,
  onChooseFile,
  onRemoveFile,
  onSubmit,
}) {
  const { t } = useLanguage();

  return (
    <AppDialog
      open={open}
      onOpenChange={(next) => {
        // Keep the dialog open while the file is being processed.
        if (!next && !isProcessing) onClose();
      }}
      title={title}
      description={t("upload.hint")}
      size="md"
    >
      {isProcessing ? (
        <UploadProcessingPanel progress={progress} label={t("upload.status.processingFile")} />
      ) : (
        <div className="flex flex-col gap-4">
          <UploadDropzone
            file={file}
            error={error}
            onChooseFile={onChooseFile}
            onRemoveFile={onRemoveFile}
          />
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <AppButton
            onClick={onSubmit}
            disabled={!file}
            className="h-11 w-full uppercase tracking-wide sm:mx-auto sm:w-48"
          >
            {t("upload.actions.upload")}
          </AppButton>
        </div>
      )}
    </AppDialog>
  );
}
