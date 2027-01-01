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
    id: "payment-distribution",
    name: "Payment Distribution",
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
    id: "transaction-sizes",
    name: "Transaction Sizes",
    visible: true,
    type: "half",
  },
  {
    id: "category-breakdown",
    name: "Category Breakdown",
    visible: true,
    type: "half",
  },
  {
    id: "payment-accordion",
    name: "Payment Method Expenses",
    visible: true,
    type: "full",
  },
];

const usePaymentReportLayout = createReportLayoutHook({
  storageKey: "payment_report_layout_config",
  apiEndpoint: "/api/user/report-preferences/payment",
  defaultSections: DEFAULT_SECTIONS,
  reportName: "Payment Report",
});

export default usePaymentReportLayout;
export { DEFAULT_SECTIONS as PAYMENT_REPORT_DEFAULT_SECTIONS };
