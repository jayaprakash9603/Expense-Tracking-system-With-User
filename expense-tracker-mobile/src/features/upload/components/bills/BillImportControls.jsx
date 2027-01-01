import { UploadDropzone } from "@/features/upload/components/common/UploadDropzone";
import { AppButton } from "@/shared/components/form/AppButton";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export function BillImportControls({
  file,
  fileError,
  isUploading,
  onChooseFile,
  onRemoveFile,
  onUpload,
  onReset,
}) {
  const { t } = useLanguage();

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3 md:p-4">
      <UploadDropzone
        file={file}
        error={fileError}
        disabled={isUploading}
        onChooseFile={onChooseFile}
        onRemoveFile={onRemoveFile}
      />
      <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
        <AppButton
          onClick={onUpload}
          disabled={!file || isUploading}
          isLoading={isUploading}
          className="h-10 bg-teal-600 text-white hover:bg-teal-700"
        >
          {t("upload.actions.uploadPreview")}
        </AppButton>
        <AppButton intent="secondary" onClick={onReset} disabled={isUploading} className="h-10">
          {t("upload.actions.reset")}
        </AppButton>
      </div>
      {fileError ? (
        <p role="alert" className="text-sm text-destructive">
          {fileError}
        </p>
      ) : null}
    </section>
  );
}
