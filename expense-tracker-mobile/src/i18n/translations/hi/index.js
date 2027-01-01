import core from "./core.js";
import admin from "./admin.js";
import social from "./social.js";
import auth from "./auth.js";
import profile from "./profile.js";
import settings from "./settings.js";
import dashboard from "./dashboard.js";
import expenses from "./expenses.js";
import reports from "./reports.js";
import budgets from "./budgets.js";
import bills from "./bills.js";
import categories from "./categories.js";
import upload from "./upload.js";

export const hi = {
  ...core,
  ...admin,
  ...social,
  ...auth,
  ...profile,
  ...settings,
  ...dashboard,
  ...expenses,
  ...reports,
  ...budgets,
  ...bills,
  ...categories,
  ...upload,
};
