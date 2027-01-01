export const ANALYTICS_ENDPOINTS = {
  "analytics.entity": { key: "analytics.entity", service: "analytics", method: "POST", path: "/api/analytics/entity", auth: true },
  "analytics.overview": { key: "analytics.overview", service: "analytics", method: "GET", path: "/api/analytics/overview", auth: true },
  "analytics.report-excel": { key: "analytics.report-excel", service: "analytics", method: "GET", path: "/api/analytics/report/excel", auth: true },
};

export default ANALYTICS_ENDPOINTS;
