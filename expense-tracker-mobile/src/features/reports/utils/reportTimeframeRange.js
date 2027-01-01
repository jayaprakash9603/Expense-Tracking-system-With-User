import { getTimeframeDateRange } from "@/shared/utils/chart/timeframeResolver";
import { formatLocalDateKey } from "@/shared/utils/format/localDateKey";

function formatLocalDate(d) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return "";
  return formatLocalDateKey(d);
}

export function getDateRangeForReportTimeframe(timeframe) {
  const { start, end } = getTimeframeDateRange(timeframe);
  return {
    fromDate: formatLocalDate(start),
    toDate: formatLocalDate(end),
  };
}
