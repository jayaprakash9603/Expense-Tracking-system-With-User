import { createReportLayoutHook } from "../../reports/hooks/useReportLayoutFactory";

const DEFAULT_SECTIONS = [
  {
    id: "overview-cards",
    name: "Overview Cards",
    visible: true,
    type: "full",
  },
  {
    id: "access-level-chart",
    name: "Access Level Distribution",
    visible: true,
    type: "half",
  },
  {
    id: "activity-chart",
    name: "Friendship Activity",
    visible: true,
    type: "half",
  },
  {
    id: "sharing-status-chart",
    name: "Sharing Status Overview",
    visible: true,
    type: "half",
  },
  {
    id: "top-friends-chart",
    name: "Top Active Friends",
    visible: true,
    type: "half",
  },
  {
    id: "friends-table",
    name: "Friends Overview Table",
    visible: true,
    type: "full",
  },
];

const useFriendshipReportLayout = createReportLayoutHook({
  storageKey: "friendship_report_layout_config",
  apiEndpoint: "/api/user/report-preferences/friendship",
  defaultSections: DEFAULT_SECTIONS,
  reportName: "Friendship Report",
});

export default useFriendshipReportLayout;
export { DEFAULT_SECTIONS as FRIENDSHIP_REPORT_DEFAULT_SECTIONS };
