import { FileSpreadsheet, Upload } from "lucide-react";

import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadList,
  FileUploadTrigger,
} from "@/components/ui/file-upload";
import { EXCEL_ACCEPT, EXCEL_MAX_FILE_SIZE_MB } from "@/features/upload/utils/excelFile";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

// Single-file Excel picker: drag-and-drop, click or keyboard to browse, and the chosen file listed below.
export function UploadDropzone({ file, error = "", disabled = false, onChooseFile, onRemoveFile }) {
  const { t } = useLanguage();
  const files = file ? [file] : [];

  return (
    <div className="rounded-md bg-background p-4 text-foreground">
      <FileUpload
        value={files}
        accept={EXCEL_ACCEPT}
        disabled={disabled}
        invalid={Boolean(error)}
        className="max-w-none"
        onValueChange={(next) => {
          if (next.length > 0) {
            onChooseFile?.(next[next.length - 1]);
          } else {
            onRemoveFile?.();
          }
        }}
      >
        <FileUploadDropzone>
          <div className="flex flex-col items-center gap-1 text-center">
            <div className="flex items-center justify-center rounded-full border bg-background p-2.5 shadow-sm">
              <Upload className="size-6 text-muted-foreground" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium">{t("upload.dropzone.title")}</p>
            <p className="text-xs text-muted-foreground">{t("upload.dropzone.subtitle")}</p>
            <p className="text-xs text-muted-foreground">
              {t("upload.dropzone.maxSize", { size: EXCEL_MAX_FILE_SIZE_MB })}
            </p>
          </div>
          <FileUploadTrigger>{t("upload.dropzone.browse")}</FileUploadTrigger>
        </FileUploadDropzone>
        {files.length > 0 ? (
          <FileUploadList>
            {files.map((item, index) => (
              <FileUploadItem
                key={`${item.name}-${index}`}
                file={item}
                index={index}
                removeLabel={t("upload.dialog.removeFile")}
                preview={<FileSpreadsheet className="size-5 text-primary" aria-hidden="true" />}
              />
            ))}
          </FileUploadList>
        ) : null}
      </FileUpload>
    </div>
  );
}
