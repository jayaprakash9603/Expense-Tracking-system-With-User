const GOOGLE_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_USERINFO_ENDPOINT = "https://www.googleapis.com/oauth2/v3/userinfo";
const OAUTH_CALLBACK_PATH = "/oauth/callback";
const POPUP_WIDTH = 500;
const POPUP_HEIGHT = 600;
const POPUP_WATCH_INTERVAL_MS = 500;

export const GOOGLE_OAUTH_MESSAGE = {
  SUCCESS: "GOOGLE_OAUTH_SUCCESS",
  ERROR: "GOOGLE_OAUTH_ERROR",
};

export function buildGoogleAuthUrl(clientId) {
  const url = new URL(GOOGLE_AUTH_ENDPOINT);
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", `${window.location.origin}${OAUTH_CALLBACK_PATH}`);
  url.searchParams.set("response_type", "token");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("prompt", "select_account");
  return url.toString();
}

function openCenteredPopup(url) {
  const left = window.screenX + (window.outerWidth - POPUP_WIDTH) / 2;
  const top = window.screenY + (window.outerHeight - POPUP_HEIGHT) / 2;
  return window.open(
    url,
    "Google Sign-In",
    `width=${POPUP_WIDTH},height=${POPUP_HEIGHT},left=${left},top=${top},scrollbars=yes,resizable=yes`,
  );
}

export function requestGoogleAccessToken(clientId) {
  return new Promise((resolve, reject) => {
    const popup = openCenteredPopup(buildGoogleAuthUrl(clientId));
    if (!popup) {
      reject(new Error("Popup was blocked. Please allow popups for this site and try again."));
      return;
    }

    const stopListening = () => {
      window.removeEventListener("message", handleMessage);
      clearInterval(closedWatcher);
    };

    const handleMessage = (event) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === GOOGLE_OAUTH_MESSAGE.SUCCESS && event.data.accessToken) {
        stopListening();
        resolve(event.data.accessToken);
      } else if (event.data?.type === GOOGLE_OAUTH_MESSAGE.ERROR) {
        stopListening();
        reject(new Error(event.data.error || "Google Sign-In failed"));
      }
    };

    const closedWatcher = setInterval(() => {
      if (popup.closed) {
        stopListening();
        reject(new Error("Google sign-in was cancelled"));
      }
    }, POPUP_WATCH_INTERVAL_MS);

    window.addEventListener("message", handleMessage);
  });
}

export async function fetchGoogleUserInfo(accessToken) {
  const response = await fetch(GOOGLE_USERINFO_ENDPOINT, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) {
    throw new Error("Failed to get user info from Google");
  }
  return response.json();
}

export function buildGoogleLoginPayload(accessToken, userInfo) {
  return {
    credential: accessToken,
    email: userInfo.email,
    name: userInfo.name,
    givenName: userInfo.given_name,
    familyName: userInfo.family_name,
    picture: userInfo.picture,
    sub: userInfo.sub,
    locale: userInfo.locale,
  };
}

export function parseOAuthCallbackHash(hash) {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const accessToken = params.get("access_token");
  if (accessToken) {
    return { accessToken };
  }
  return { error: params.get("error_description") || params.get("error") || "Authentication failed" };
}
