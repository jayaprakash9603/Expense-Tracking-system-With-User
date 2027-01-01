import { useCallback, useState } from "react";

import { EXCEL_MAX_FILE_SIZE_MB, getExcelFileError } from "@/features/upload/utils/excelFile";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

/**
 * Dialog-driven Excel import used by the expense and category upload pages.
 * `parseFile(file, onProgress)` must resolve to `{ data, error }` (safeApiCall contract).
 * Flows that can report progress call `onProgress(percent)`; others leave `progress` null.
 */
export function useExcelImportFlow({ parseFile, onParsed, fallbackErrorKey = "upload.status.uploadFailed" }) {
  const { t } = useLanguage();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [isProcessing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(null);

  const openDialog = useCallback(() => {
    setFile(null);
    setFileError("");
    setUploadError("");
    setDialogOpen(true);
  }, []);

  const closeDialog = useCallback(() => {
    setDialogOpen(false);
    setFile(null);
    setFileError("");
  }, []);

  const chooseFile = useCallback(
    (candidate) => {
      if (!candidate) return;
      const problem = getExcelFileError(candidate);
      if (problem) {
        setFile(null);
        setFileError(
          problem === "fileTooLarge"
            ? t("upload.errors.fileTooLarge", { size: EXCEL_MAX_FILE_SIZE_MB })
            : t("upload.errors.invalidFileType"),
        );
        return;
      }
      setFile(candidate);
      setFileError("");
    },
    [t],
  );

  const removeFile = useCallback(() => {
    setFile(null);
    setFileError("");
  }, []);

  const submit = useCallback(async () => {
    if (!file) {
      setFileError(t("upload.errors.noFileSelected"));
      return;
    }

    // The dialog stays open while the file is processed and shows progress inside it.
    setFileError("");
    setUploadError("");
    setProcessing(true);
    setProgress(null);
    const { data, error } = await parseFile(file, setProgress);
    setProcessing(false);
    setProgress(null);
    setDialogOpen(false);
    setFile(null);

    if (error) {
      setUploadError(error.message || t(fallbackErrorKey));
      return;
    }

    const rows = Array.isArray(data) ? data : [];
    if (rows.length === 0) {
      setUploadError(t("upload.errors.noRows"));
      return;
    }
    onParsed(rows);
  }, [file, parseFile, onParsed, t, fallbackErrorKey]);

  return {
    isDialogOpen,
    file,
    fileError,
    uploadError,
    isProcessing,
    progress,
    openDialog,
    closeDialog,
    chooseFile,
    removeFile,
    submit,
  };
}
