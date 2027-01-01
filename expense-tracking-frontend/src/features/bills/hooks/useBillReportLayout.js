import { createReportLayoutHook } from "../../reports/hooks/useReportLayoutFactory";

const DEFAULT_SECTIONS = [
  {
    id: "overview-cards",
    name: "Overview Cards",
    visible: true,
    type: "full",
  },
  {
    id: "category-chart",
    name: "Expenses by Category",
    visible: true,
    type: "half",
  },
  {
    id: "payment-method-chart",
    name: "Payment Methods",
    visible: true,
    type: "half",
  },
  {
    id: "expense-trend",
    name: "Expense Trend",
    visible: true,
    type: "full",
  },
  {
    id: "top-items-radial",
    name: "Top Expense Items (Radial)",
    visible: true,
    type: "half",
  },
  {
    id: "top-items-bar",
    name: "Top Expense Items (Bar)",
    visible: true,
    type: "half",
  },
  {
    id: "bills-table",
    name: "Detailed Bills Table",
    visible: true,
    type: "full",
  },
  {
    id: "category-breakdown",
    name: "Category Breakdown",
    visible: true,
    type: "full",
  },
];

const useBillReportLayout = createReportLayoutHook({
  storageKey: "bill_report_layout_config",
  apiEndpoint: "/api/user/report-preferences/bill",
  defaultSections: DEFAULT_SECTIONS,
  reportName: "Bill Report",
});

export default useBillReportLayout;
export { DEFAULT_SECTIONS as BILL_REPORT_DEFAULT_SECTIONS };
