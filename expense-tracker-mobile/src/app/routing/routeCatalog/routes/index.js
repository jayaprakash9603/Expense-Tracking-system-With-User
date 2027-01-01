import { ADMIN_ROUTES } from "./adminRoutes";
import { FINANCE_ROUTES } from "./financeRoutes";
import { INSIGHTS_ROUTES } from "./insightsRoutes";
import { MAIN_ROUTES } from "./mainRoutes";
import { SOCIAL_ROUTES } from "./socialRoutes";
import { TOOLS_ROUTES } from "./toolsRoutes";

export const ROUTE_CATALOG = [
  ...MAIN_ROUTES,
  ...FINANCE_ROUTES,
  ...SOCIAL_ROUTES,
  ...INSIGHTS_ROUTES,
  ...TOOLS_ROUTES,
  ...ADMIN_ROUTES,
];
