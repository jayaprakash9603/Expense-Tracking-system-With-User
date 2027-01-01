export function computeDateRange(timeframe, now = new Date()) {
  const to = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  );
  let from;
  switch (timeframe) {
    case "week": {
      const d = new Date(to);
      d.setUTCDate(d.getUTCDate() - 6);
      from = d;
      break;
    }
    case "quarter": {
      const d = new Date(to);
      d.setUTCMonth(d.getUTCMonth() - 2, 1);
      from = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
      break;
    }
    case "year": {
      from = new Date(Date.UTC(to.getUTCFullYear(), 0, 1));
      break;
    }
    case "last_year": {
      const lastYear = to.getUTCFullYear() - 1;
      from = new Date(Date.UTC(lastYear, 0, 1));

      const endOfLastYear = new Date(Date.UTC(lastYear, 11, 31));
      const fmt = (dt) => dt.toISOString().slice(0, 10);
      return { fromDate: fmt(from), toDate: fmt(endOfLastYear) };
    }
    case "all_time": {

      from = new Date(Date.UTC(2002, 0, 15));
      break;
    }
    case "month":
    default: {
      from = new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), 1));
      break;
    }
  }
  const fmt = (dt) => dt.toISOString().slice(0, 10);
  return { fromDate: fmt(from), toDate: fmt(to) };
}

export function buildReportParams({
  timeframe,
  flowType,
  friendId,
  rangeOverride,
}) {
  const baseRange =
    rangeOverride && rangeOverride.fromDate && rangeOverride.toDate
      ? rangeOverride
      : computeDateRange(timeframe);
  const params = {
    fromDate: baseRange.fromDate,
    toDate: baseRange.toDate,
  };

  const normalizeType = (value) => {
    const key = String(value || "").toLowerCase();
    if (!key || key === "all") return null;
    if (key === "outflow" || key === "loss") return "loss";
    if (key === "inflow" || key === "gain") return "gain";
    return null;
  };

  const normalizedType = normalizeType(flowType);
  if (normalizedType) {
    params.type = normalizedType;
  }

  const legacyFlow = String(flowType || "").toLowerCase();
  if (legacyFlow === "inflow" || legacyFlow === "outflow") {
    params.flowType = legacyFlow;
  }
  if (friendId) params.targetId = friendId;
  return params;
}

export async function fetchWithReportParams(
  apiFn,
  { timeframe, flowType, friendId, rangeOverride }
) {
  const params = buildReportParams({
    timeframe,
    flowType,
    friendId,
    rangeOverride,
  });
  return apiFn(params);
}
