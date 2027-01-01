import { getAppConfig } from "../platform/config/appConfig";
import { getContainer } from "../platform/container";
import { bootstrapPlatform } from "../platform/bootstrap";

const container = bootstrapPlatform();
const config = getAppConfig();

export const API_BASE_URL = config.apiBaseUrl;
export const NOTIFICATION_WS_URL = config.notificationWsUrl;
export const CHAT_WS_URL = config.chatWsUrl;
export const STORY_WS_URL = config.storyWsUrl;

export const api = container.http._axios || container.http;

export const updateAuthHeader = () => {
  const token = container.tokenPort.getToken();
  if (api?.defaults?.headers) {
    api.defaults.headers.Authorization = token ? `Bearer ${token}` : null;
  }
};

updateAuthHeader();

export { getContainer, getAppConfig };
