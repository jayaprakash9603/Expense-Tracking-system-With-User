import { CORE_ACTIONS } from "./coreActions";
import { FRIEND_AND_LIST_ACTIONS } from "./friendAndListActions";
import { WORKSPACE_ACTIONS } from "./workspaceActions";
import { SETTINGS_ACTIONS } from "./settingsActions";
import { ADMIN_AND_SUPPORT_ACTIONS } from "./adminAndSupportActions";

export const QUICK_ACTIONS = [
  ...CORE_ACTIONS,
  ...FRIEND_AND_LIST_ACTIONS,
  ...WORKSPACE_ACTIONS,
  ...SETTINGS_ACTIONS,
  ...ADMIN_AND_SUPPORT_ACTIONS,
];
