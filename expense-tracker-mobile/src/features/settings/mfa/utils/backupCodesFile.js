const BACKUP_CODES_FILE_NAME = "expensio-mfa-backup-codes.txt";

export function buildBackupCodesText({ codes, accountEmail, generatedAt }) {
  return [
    "Expensio Finance - MFA Backup Codes",
    `Generated: ${generatedAt.toLocaleString()}`,
    `Account: ${accountEmail}`,
    "",
    "IMPORTANT: Keep these codes safe and secure!",
    "Each code can only be used once.",
    "",
    ...codes.map((code, index) => `${index + 1}. ${code}`),
    "",
    "If you lose your authenticator device, use one of these codes to sign in.",
    "",
  ].join("\n");
}

export function downloadBackupCodesFile(content) {
  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = BACKUP_CODES_FILE_NAME;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
