import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/config/api";
import { store } from "@/redux/store";
import { LOGOUT } from "@/redux/auth/auth.actionTypes";
import { ensureProfileLoaded, getProfileAction } from "@/redux/auth/auth.actions";
import {
  clearUserSettings,
  ensureUserSettingsLoaded,
} from "@/redux/userSettings/userSettings.actions";
import { setTheme } from "@/redux/theme/theme.actions";

const PROFILE_URL = "/api/user/profile";
const SETTINGS_URL = "/api/settings";
const profile = { id: 1, email: "test.user@example.com", role: "USER", currentMode: "USER" };
const settings = { themeMode: "light", language: "en" };

const setSessionToken = (token) => {
  localStorage.setItem("jwt", token);
  sessionStorage.setItem("expensio_demo_jwt", token);
};

describe("session bootstrap", () => {
  let getSpy;

  const requestCount = (url) => getSpy.mock.calls.filter(([path]) => path === url).length;

  beforeEach(() => {
    setSessionToken("test-jwt");
    store.dispatch({ type: LOGOUT });
    getSpy = vi.spyOn(api, "get").mockImplementation(async (url) => ({
      data: url === PROFILE_URL ? profile : settings,
    }));
  });

  afterEach(() => {
    getSpy.mockRestore();
    localStorage.clear();
    sessionStorage.clear();
  });

  it("loads profile and settings once and reuses them for repeated callers", async () => {
    await store.dispatch(ensureProfileLoaded());
    await store.dispatch(ensureUserSettingsLoaded());
    await store.dispatch(ensureProfileLoaded());
    await store.dispatch(ensureUserSettingsLoaded());

    expect(requestCount(PROFILE_URL)).toBe(1);
    expect(requestCount(SETTINGS_URL)).toBe(1);
    expect(store.getState().auth.user).toMatchObject({ email: profile.email });
    expect(store.getState().userSettings.settings).toEqual(settings);
  });

  it("shares a single in-flight request between concurrent callers", async () => {
    await Promise.all([
      store.dispatch(ensureProfileLoaded()),
      store.dispatch(ensureProfileLoaded()),
      store.dispatch(ensureUserSettingsLoaded()),
      store.dispatch(ensureUserSettingsLoaded()),
    ]);

    expect(requestCount(PROFILE_URL)).toBe(1);
    expect(requestCount(SETTINGS_URL)).toBe(1);
  });

  it("applies the theme from loaded settings", async () => {
    store.dispatch(setTheme("dark"));

    await store.dispatch(ensureUserSettingsLoaded());

    expect(store.getState().theme.mode).toBe("light");
  });

  it("refetches the profile for a new session after logout", async () => {
    await store.dispatch(ensureProfileLoaded());
    store.dispatch({ type: LOGOUT });
    setSessionToken("next-jwt");

    await store.dispatch(ensureProfileLoaded());

    expect(requestCount(PROFILE_URL)).toBe(2);
  });

  it("refetches settings after they were cleared", async () => {
    await store.dispatch(ensureUserSettingsLoaded());
    store.dispatch(clearUserSettings());

    await store.dispatch(ensureUserSettingsLoaded());

    expect(requestCount(SETTINGS_URL)).toBe(2);
  });

  it("keeps explicit profile refreshes as real requests", async () => {
    await store.dispatch(ensureProfileLoaded());

    await store.dispatch(getProfileAction());

    expect(requestCount(PROFILE_URL)).toBe(2);
  });
});
