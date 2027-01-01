import React from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter } from "react-router-dom";
import { MfaSetupPage } from "./MfaSetupPage";
import { fetchMfaStatus, startMfaSetup, enableMfa } from "../mfa/services/mfaService";

vi.mock("@/shared/hooks/i18n/useLanguage", async () => {
  const { en } = await import("@/i18n/translations/en/index.js");
  const translate = (key) => key.split(".").reduce((node, part) => node?.[part], en) ?? key;
  return { useLanguage: () => ({ t: translate }) };
});

vi.mock("@/redux/auth/auth.actions", () => ({
  getProfileAction: () => ({ type: "PROFILE_REFRESH" }),
}));

vi.mock("@/shared/components/overlay/AppToast", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("../mfa/services/mfaService", () => ({
  fetchMfaStatus: vi.fn(),
  startMfaSetup: vi.fn(),
  enableMfa: vi.fn(),
  disableMfa: vi.fn(),
  regenerateBackupCodes: vi.fn(),
}));

const SETUP_RESPONSE = {
  secret: "GGUR7GMKJQ7BSSDV4TNKNR3DYF3R3U4F",
  issuer: "Expensio Finance",
  qrCodeDataUri: "data:image/png;base64,AAAA",
};

function renderPage() {
  const store = configureStore({
    reducer: { auth: (state = { user: { email: "user@example.com" } }) => state },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <MfaSetupPage />
      </MemoryRouter>
    </Provider>,
  );
}

describe("MfaSetupPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows the enabled state with remaining backup codes when MFA is on", async () => {
    fetchMfaStatus.mockResolvedValue({
      data: { mfaEnabled: true, remainingBackupCodes: 5, activePriority: "MFA" },
    });

    renderPage();

    expect(await screen.findByText("MFA is Enabled")).toBeInTheDocument();
    expect(screen.getByText("5 backup codes remaining")).toBeInTheDocument();
    expect(screen.getByText("Primary Auth")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Disable MFA" })).toBeInTheDocument();
  });

  it("shows the QR step with the manual secret after starting setup", async () => {
    fetchMfaStatus.mockResolvedValue({ data: { mfaEnabled: false } });
    startMfaSetup.mockResolvedValue({ data: SETUP_RESPONSE });

    renderPage();

    fireEvent.click(await screen.findByRole("button", { name: "Get Started" }));

    expect(await screen.findByText("1. Scan QR Code")).toBeInTheDocument();
    expect(screen.getByText(SETUP_RESPONSE.secret)).toBeInTheDocument();
    expect(screen.getByAltText("MFA QR code")).toHaveAttribute("src", SETUP_RESPONSE.qrCodeDataUri);
  });

  it("enables MFA with the typed code and shows the backup codes", async () => {
    fetchMfaStatus.mockResolvedValue({ data: { mfaEnabled: false } });
    startMfaSetup.mockResolvedValue({ data: SETUP_RESPONSE });
    enableMfa.mockResolvedValue({ data: { backupCodes: ["CODE-0001", "CODE-0002"] } });

    const { container } = renderPage();

    fireEvent.click(await screen.findByRole("button", { name: "Get Started" }));
    fireEvent.click(await screen.findByRole("button", { name: "Continue" }));
    expect(await screen.findByText("2. Verify Setup")).toBeInTheDocument();

    const verifyButton = screen.getByRole("button", { name: "Verify & Enable" });
    expect(verifyButton).toBeDisabled();

    const digitBoxes = container.querySelectorAll('input[inputmode="numeric"]');
    "123456".split("").forEach((digit, index) => {
      fireEvent.change(digitBoxes[index], { target: { value: digit } });
    });

    await waitFor(() =>
      expect(enableMfa).toHaveBeenCalledWith({ tempSecret: SETUP_RESPONSE.secret, otp: "123456" }),
    );
    expect(await screen.findByText("CODE-0001")).toBeInTheDocument();
    expect(screen.getByText("CODE-0002")).toBeInTheDocument();
  });
});
