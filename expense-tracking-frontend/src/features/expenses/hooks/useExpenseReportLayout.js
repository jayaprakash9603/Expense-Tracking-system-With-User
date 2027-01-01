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
    id: "category-breakdown",
    name: "Category Breakdown",
    visible: true,
    type: "half",
  },
  {
    id: "payment-methods",
    name: "Payment Methods",
    visible: true,
    type: "half",
  },
  {
    id: "expenses-accordion",
    name: "Grouped Expenses",
    visible: true,
    type: "full",
  },
];

const useExpenseReportLayout = createReportLayoutHook({
  storageKey: "expense_report_layout_config",
  apiEndpoint: "/api/user/report-preferences/expense",
  defaultSections: DEFAULT_SECTIONS,
  reportName: "Expense Report",
});

export default useExpenseReportLayout;
export { DEFAULT_SECTIONS as EXPENSE_REPORT_DEFAULT_SECTIONS };
