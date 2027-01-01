import * as types from "./session.actionTypes";

export const markProfileLoaded = (jwt) => ({ type: types.SESSION_PROFILE_LOADED, payload: jwt });

export const markSettingsLoaded = (jwt) => ({ type: types.SESSION_SETTINGS_LOADED, payload: jwt });
