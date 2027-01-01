export const CHART_COLORS = [
  "#14b8a6",
  "#06d6a0",
  "#118ab2",
  "#ffd166",
  "#f77f00",
  "#e63946",
  "#073b4c",
  "#fcbf49",
  "#f95738",
  "#a8dadc",
  "#457b9d",
  "#1d3557",
];

export function getChartColors(limit) {
  if (typeof limit === "number" && limit > 0) {
    return CHART_COLORS.slice(0, limit);
  }
  return [...CHART_COLORS];
}
