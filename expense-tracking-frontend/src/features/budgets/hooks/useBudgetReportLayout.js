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
    id: "recurring-expenses",
    name: "Top Recurring Expenses",
    visible: true,
    type: "half",
  },
  {
    id: "loss-gain-breakdown",
    name: "Loss/Gain Breakdown",
    visible: true,
    type: "half",
  },
  {
    id: "category-distribution",
    name: "Category Distribution",
    visible: true,
    type: "full",
  },
  {
    id: "payment-distribution",
    name: "Payment Method Distribution",
    visible: true,
    type: "full",
  },
  {
    id: "budget-overview-grid",
    name: "Budget Overview Grid",
    visible: true,
    type: "full",
  },
  {
    id: "budget-accordion",
    name: "Individual Budget Details",
    visible: true,
    type: "full",
  },
];

const useBudgetReportLayout = createReportLayoutHook({
  storageKey: "budget_report_layout_config",
  apiEndpoint: "/api/user/report-preferences/budget",
  defaultSections: DEFAULT_SECTIONS,
  reportName: "Budget Report",
});

export default useBudgetReportLayout;
export { DEFAULT_SECTIONS as BUDGET_REPORT_DEFAULT_SECTIONS };
