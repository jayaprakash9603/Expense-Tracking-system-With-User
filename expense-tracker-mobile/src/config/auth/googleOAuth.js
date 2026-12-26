import { getAppConfig } from "@/config/runtime/parseAppConfig";

const DEFAULT_GOOGLE_CLIENT_ID =
  "214438901958-uigakv87vusc9veirq3l5ocfpfr1do3a.apps.googleusercontent.com";

export function resolveGoogleSignInClientId() {
  const cfg = getAppConfig();
  if (cfg.isDemo || !cfg.featureFlags.googleOAuth) return "";
  return cfg.googleClientId || DEFAULT_GOOGLE_CLIENT_ID;
}
