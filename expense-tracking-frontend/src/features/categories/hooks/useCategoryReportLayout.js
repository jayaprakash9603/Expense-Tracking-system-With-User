import { createReportLayoutHook } from "../../reports/hooks/useReportLayoutFactory";

const DEFAULT_SECTIONS = [
  {
    id: "overview-cards",
    name: "Overview Cards",
    visible: true,
    type: "full",
  },
  {
    id: "daily-spending",
    name: "Daily Spending Pattern",
    visible: true,
    type: "full",
  },
  {
    id: "usage-analysis",
    name: "Usage Analysis",
    visible: true,
    type: "full",
  },
  {
    id: "category-distribution",
    name: "Category Distribution",
    visible: true,
    type: "full",
  },
  {
    id: "category-accordion",
    name: "Category Expenses",
    visible: true,
    type: "full",
  },
];

const useCategoryReportLayout = createReportLayoutHook({
  storageKey: "category_report_layout_config",
  apiEndpoint: "/api/user/report-preferences/category",
  defaultSections: DEFAULT_SECTIONS,
  reportName: "Category Report",
});

export default useCategoryReportLayout;
export { DEFAULT_SECTIONS as CATEGORY_REPORT_DEFAULT_SECTIONS };
