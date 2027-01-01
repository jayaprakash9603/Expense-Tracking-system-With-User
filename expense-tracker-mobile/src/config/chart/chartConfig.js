export const DEFAULT_TIMEFRAME_OPTIONS = [
  { id: "this_week", labelKey: "chart.thisWeek" },
  { id: "this_month", labelKey: "chart.thisMonth" },
  { id: "last_month", labelKey: "chart.lastMonth" },
  { id: "last_3_months", labelKey: "chart.lastThreeMonths" },
  { id: "last_6_months", labelKey: "chart.lastSixMonths" },
  { id: "quarter", labelKey: "chart.quarter" },
  { id: "this_year", labelKey: "chart.thisYear" },
  { id: "last_year", labelKey: "chart.lastYear" },
  { id: "all_time", labelKey: "chart.allTime" },
];

export const SPENDING_FLOW_OPTIONS = [
  { id: "loss", labelKey: "dashboard.loss", color: "#ef4444" },
  { id: "gain", labelKey: "dashboard.gain", color: "#10b981" },
];

export const TOOLTIP_CONFIG = {
  contentStyle: {
    borderRadius: "8px",
    border: "1px solid hsl(var(--border))",
    background: "hsl(var(--popover))",
    color: "hsl(var(--popover-foreground))",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    padding: "8px 12px",
    fontSize: "13px",
  },
  cursor: { fill: "hsl(var(--muted))", fillOpacity: 0.3 },
};

export const CHART_THEME = {
  gridColor: "hsl(var(--border))",
  axisColor: "hsl(var(--muted-foreground))",
  labelColor: "hsl(var(--muted-foreground))",
};

export const CHART_BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
};

export const CHART_HEIGHTS = {
  compact: 200,
  default: 300,
  expanded: 400,
};

export const FLOW_PAGE_CHART_HEIGHT = 180;

// Top inset is larger than the bottom one so the top y-axis label sits the same
// distance from the card edge as the bottom x-axis labels do.
export const FLOW_BAR_CHART_MARGIN = { top: 24, right: 8, left: 0, bottom: 6 };

// The inline drill-down (Categories / Payment methods) fills whatever height the
// flow page leaves under the header, chart and KPI rows. No hard-coded calc() or
// viewport breakpoints: those clipped the list on short laptop screens (for
// example 1280x720) and left a blank gap on taller ones.
export const FLOW_INLINE_DRILLDOWN_FILL_CLASS = "flex min-h-0 flex-1 flex-col";

export function getResponsiveChartHeight(breakpoint = "sm") {
  if (breakpoint === "sm") return CHART_HEIGHTS.compact;
  if (breakpoint === "md") return CHART_HEIGHTS.default;
  return CHART_HEIGHTS.expanded;
}

export const CHART_ANIMATION = {
  duration: 800,
  easing: "ease-in-out",
};

export const AXIS_CONFIG = {
  tickLine: false,
  axisLine: false,
  tickMargin: 8,
  style: { fontSize: 12, fill: "hsl(var(--muted-foreground))" },
};
