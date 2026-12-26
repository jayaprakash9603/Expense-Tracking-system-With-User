import { describe, expect, it } from "vitest";
import { buildBackupCodesText } from "./backupCodesFile";

describe("buildBackupCodesText", () => {
  it("lists each backup code numbered with the account email", () => {
    const text = buildBackupCodesText({
      codes: ["AAAA-1111", "BBBB-2222"],
      accountEmail: "user@example.com",
      generatedAt: new Date("2026-01-01T10:00:00Z"),
    });

    expect(text).toContain("Account: user@example.com");
    expect(text).toContain("1. AAAA-1111");
    expect(text).toContain("2. BBBB-2222");
    expect(text.startsWith("Expensio Finance - MFA Backup Codes")).toBe(true);
  });
});
