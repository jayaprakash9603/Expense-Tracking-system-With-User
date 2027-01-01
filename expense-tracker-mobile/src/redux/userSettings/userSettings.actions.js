import { api } from "@/config/api";
import { getActiveJwt } from "@/shared/utils/authStorage";
import { dedupeInFlight } from "@/shared/utils/network/dedupeInFlight";
import { safeApiCall } from "@/shared/utils/network/safeApiCall";
import { setTheme } from "@/redux/theme/theme.actions";
import { markSettingsLoaded } from "@/redux/session/session.actions";
import * as types from "./userSettings.actionTypes";

export const getUserSettings = () => async (dispatch) => {
  dispatch({ type: types.FETCH_USER_SETTINGS_REQUEST });

  const { data, error } = await safeApiCall(() => api.get("/api/settings"));

  if (error) {
    dispatch({ type: types.FETCH_USER_SETTINGS_FAILURE, payload: error.message });
    return {
      success: false,
      error: error.message,
      status: error.status,
    };
  }

  dispatch({ type: types.FETCH_USER_SETTINGS_SUCCESS, payload: data });
  return { success: true, data };
};

export const updateUserSettings = (settingsData, previousSettingsData) => async (dispatch) => {
  dispatch({ type: types.UPDATE_USER_SETTINGS_REQUEST });

  if (Object.prototype.hasOwnProperty.call(settingsData || {}, "twoFactorEnabled")) {
    const { error: tfaError } = await safeApiCall(() =>
      api.put("/api/user/two-factor", { enabled: settingsData.twoFactorEnabled }),
    );

    if (tfaError) {
      dispatch({ type: types.UPDATE_USER_SETTINGS_FAILURE, payload: tfaError.message });
      return { success: false, error: tfaError.message };
    }
  }

  const { data, error } = await safeApiCall(() => api.put("/api/settings", settingsData));

  if (error) {
    if (
      Object.prototype.hasOwnProperty.call(settingsData || {}, "twoFactorEnabled") &&
      Object.prototype.hasOwnProperty.call(previousSettingsData || {}, "twoFactorEnabled")
    ) {
      await safeApiCall(() =>
        api.put("/api/user/two-factor", { enabled: previousSettingsData.twoFactorEnabled }),
      );
    }

    dispatch({ type: types.UPDATE_USER_SETTINGS_FAILURE, payload: error.message });
    return { success: false, error: error.message };
  }

  dispatch({ type: types.UPDATE_USER_SETTINGS_SUCCESS, payload: data });
  return { success: true, data };
};

export const createDefaultSettings = () => async (dispatch) => {
  dispatch({ type: types.CREATE_DEFAULT_SETTINGS_REQUEST });

  const { data, error } = await safeApiCall(() => api.post("/api/settings/default", {}));

  if (error) {
    dispatch({ type: types.CREATE_DEFAULT_SETTINGS_FAILURE, payload: error.message });
    return { success: false, error: error.message };
  }

  dispatch({ type: types.CREATE_DEFAULT_SETTINGS_SUCCESS, payload: data });
  return { success: true, data };
};

export const resetUserSettings = () => async (dispatch) => {
  dispatch({ type: types.RESET_USER_SETTINGS_REQUEST });

  const { data, error } = await safeApiCall(() => api.post("/api/settings/reset", {}));

  if (error) {
    dispatch({ type: types.RESET_USER_SETTINGS_FAILURE, payload: error.message });
    return { success: false, error: error.message };
  }

  dispatch({ type: types.RESET_USER_SETTINGS_SUCCESS, payload: data });
  return { success: true, data };
};

export const checkSettingsExist = () => async (dispatch) => {
  dispatch({ type: types.CHECK_SETTINGS_EXIST_REQUEST });

  const { data, error } = await safeApiCall(() => api.get("/api/settings/exists"));

  if (error) {
    dispatch({ type: types.CHECK_SETTINGS_EXIST_FAILURE, payload: error.message });
    return { success: false, error: error.message };
  }

  dispatch({ type: types.CHECK_SETTINGS_EXIST_SUCCESS, payload: data });
  return { success: true, data };
};

const applyLoadedPreferences = (dispatch, settings) => {
  if (settings?.language) {
    localStorage.setItem("language", settings.language);
  }
  if (settings?.themeMode) {
    localStorage.setItem("theme", settings.themeMode);
    dispatch(setTheme(settings.themeMode));
  }
};

const completeSettingsLoad = (dispatch, result) => {
  dispatch(markSettingsLoaded(getActiveJwt()));
  applyLoadedPreferences(dispatch, result.data);
  return result;
};

export const fetchOrCreateUserSettings = () => async (dispatch) => {
  const result = await dispatch(getUserSettings());
  if (result.success) {
    return completeSettingsLoad(dispatch, result);
  }
  if (result.status === 404) {
    const created = await dispatch(createDefaultSettings());
    return created.success ? completeSettingsLoad(dispatch, created) : created;
  }
  return result;
};

export const ensureUserSettingsLoaded = () => (dispatch, getState) => {
  const jwt = getActiveJwt();
  if (!jwt) {
    return Promise.resolve({ success: false });
  }
  const { session, userSettings } = getState();
  if (session.settingsJwt === jwt && userSettings.settings) {
    return Promise.resolve({ success: true, data: userSettings.settings });
  }
  return dedupeInFlight(`settings:${jwt}`, () => dispatch(fetchOrCreateUserSettings()));
};

export const clearUserSettings = () => ({ type: types.CLEAR_USER_SETTINGS });
