import * as types from "./session.actionTypes";

const initialState = {
  profileJwt: null,
  settingsJwt: null,
};

export const sessionReducer = (state = initialState, action) => {
  switch (action.type) {
    case types.SESSION_PROFILE_LOADED:
      return { ...state, profileJwt: action.payload };

    case types.SESSION_SETTINGS_LOADED:
      return { ...state, settingsJwt: action.payload };

    default:
      return state;
  }
};
