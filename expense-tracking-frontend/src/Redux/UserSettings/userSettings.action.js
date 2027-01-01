import { api } from "../../config/api";
import { safeApiCall } from "../../utils/api/safeApiCall";
import * as actionTypes from "./userSettings.actionType";

export const getUserSettings = () => async (dispatch) => {
  dispatch({ type: actionTypes.FETCH_USER_SETTINGS_REQUEST });

  const { data, error } = await safeApiCall(() => api.get(`/api/settings`));

  if (error) {
    const message = error.message || "Failed to fetch settings";
    console.error("Error fetching user settings:", error);
    dispatch({
      type: actionTypes.FETCH_USER_SETTINGS_FAILURE,
      payload: message,
    });
    return error;
  }

  dispatch({
    type: actionTypes.FETCH_USER_SETTINGS_SUCCESS,
    payload: data,
  });

  return data;
};

export const updateUserSettings =
  (settingsData, previousSettingsData) => async (dispatch) => {
    dispatch({ type: actionTypes.UPDATE_USER_SETTINGS_REQUEST });

    if (
      Object.prototype.hasOwnProperty.call(
        settingsData || {},
        "twoFactorEnabled",
      )
    ) {
      const { error: userServiceError } = await safeApiCall(() =>
        api.put("/api/user/two-factor", {
          enabled: settingsData.twoFactorEnabled,
        }),
      );

      if (userServiceError) {
        const message =
          userServiceError.message ||
          "Failed to update two-factor authentication";
        console.error("Error updating 2FA in user-service:", userServiceError);
        dispatch({
          type: actionTypes.UPDATE_USER_SETTINGS_FAILURE,
          payload: message,
        });
        return userServiceError;
      }
    }

    const { data, error } = await safeApiCall(() =>
      api.put(`/api/settings`, settingsData),
    );

    if (error) {
      const message = error.message || "Failed to update settings";
      console.error("Error updating user settings:", error);

      if (
        Object.prototype.hasOwnProperty.call(
          settingsData || {},
          "twoFactorEnabled",
        ) &&
        Object.prototype.hasOwnProperty.call(
          previousSettingsData || {},
          "twoFactorEnabled",
        )
      ) {
        await safeApiCall(() =>
          api.put("/api/user/two-factor", {
            enabled: previousSettingsData.twoFactorEnabled,
          }),
        );
      }

      dispatch({
        type: actionTypes.UPDATE_USER_SETTINGS_FAILURE,
        payload: message,
      });
      return error;
    }

    dispatch({
      type: actionTypes.UPDATE_USER_SETTINGS_SUCCESS,
      payload: data,
    });

    return data;
  };

export const createDefaultSettings = () => async (dispatch) => {
  dispatch({ type: actionTypes.CREATE_DEFAULT_SETTINGS_REQUEST });

  const { data, error } = await safeApiCall(() =>
    api.post(`/api/settings/default`, {}),
  );

  if (error) {
    const message = error.message || "Failed to create default settings";
    console.error("Error creating default settings:", error);
    dispatch({
      type: actionTypes.CREATE_DEFAULT_SETTINGS_FAILURE,
      payload: message,
    });
    return error;
  }

  dispatch({
    type: actionTypes.CREATE_DEFAULT_SETTINGS_SUCCESS,
    payload: data,
  });

  return data;
};

export const resetUserSettings = () => async (dispatch) => {
  dispatch({ type: actionTypes.RESET_USER_SETTINGS_REQUEST });

  const { data, error } = await safeApiCall(() =>
    api.post(`/api/settings/reset`, {}),
  );

  if (error) {
    const message = error.message || "Failed to reset settings";
    console.error("Error resetting user settings:", error);
    dispatch({
      type: actionTypes.RESET_USER_SETTINGS_FAILURE,
      payload: message,
    });
    return error;
  }

  dispatch({
    type: actionTypes.RESET_USER_SETTINGS_SUCCESS,
    payload: data,
  });

  return data;
};

export const checkSettingsExist = () => async (dispatch) => {
  dispatch({ type: actionTypes.CHECK_SETTINGS_EXIST_REQUEST });

  const { data, error } = await safeApiCall(() =>
    api.get(`/api/settings/exists`),
  );

  if (error) {
    const message = error.message || "Failed to check settings";
    console.error("Error checking settings existence:", error);
    dispatch({
      type: actionTypes.CHECK_SETTINGS_EXIST_FAILURE,
      payload: message,
    });
    return error;
  }

  dispatch({
    type: actionTypes.CHECK_SETTINGS_EXIST_SUCCESS,
    payload: data,
  });

  return data;
};

export const fetchOrCreateUserSettings = () => async (dispatch) => {
  try {

    const settings = await dispatch(getUserSettings());
    return settings;
  } catch (error) {

    if (error?.status === 404) {
      console.log("Settings not found, creating default settings...");
      const defaultSettings = await dispatch(createDefaultSettings());
      return defaultSettings;
    }

    return error;
  }
};

export const clearUserSettings = () => ({
  type: actionTypes.CLEAR_USER_SETTINGS,
});
