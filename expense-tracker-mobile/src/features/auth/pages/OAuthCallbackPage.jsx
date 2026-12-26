import React, { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import {
  GOOGLE_OAUTH_MESSAGE,
  parseOAuthCallbackHash,
} from "../utils/googleOAuthFlow";

const POPUP_CLOSE_DELAY_MS = 500;

export function OAuthCallbackPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    const { accessToken, error } = parseOAuthCallbackHash(window.location.hash);

    if (!window.opener) {
      navigate("/login", { replace: true });
      return undefined;
    }

    const message = accessToken
      ? { type: GOOGLE_OAUTH_MESSAGE.SUCCESS, accessToken }
      : { type: GOOGLE_OAUTH_MESSAGE.ERROR, error };
    window.opener.postMessage(message, window.location.origin);

    const closeTimer = setTimeout(() => window.close(), POPUP_CLOSE_DELAY_MS);
    return () => clearTimeout(closeTimer);
  }, [navigate]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background p-6 text-center">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <h1 className="text-lg font-semibold">{t("auth.google.completing")}</h1>
      <p className="text-sm text-muted-foreground">{t("auth.google.waiting")}</p>
    </div>
  );
}

export default OAuthCallbackPage;
