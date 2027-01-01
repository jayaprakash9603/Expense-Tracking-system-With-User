export const EXCEL_ACCEPT = ".xls,.xlsx";

export const EXCEL_MAX_FILE_SIZE_MB = 5;
export const EXCEL_MAX_FILE_SIZE_BYTES = EXCEL_MAX_FILE_SIZE_MB * 1024 * 1024;

const EXCEL_EXTENSIONS = ["xls", "xlsx"];

export function isExcelFile(file) {
  if (!file || typeof file.name !== "string") return false;
  const dotIndex = file.name.lastIndexOf(".");
  if (dotIndex < 0) return false;
  return EXCEL_EXTENSIONS.includes(file.name.slice(dotIndex + 1).toLowerCase());
}

// Returns "" when the file can be used, otherwise the reason key ("invalidFileType" | "fileTooLarge").
export function getExcelFileError(file) {
  if (!isExcelFile(file)) return "invalidFileType";
  if (file.size > EXCEL_MAX_FILE_SIZE_BYTES) return "fileTooLarge";
  return "";
}

export function buildExcelFormData(file) {
  const formData = new window.FormData();
  formData.append("file", file);
  return formData;
}
