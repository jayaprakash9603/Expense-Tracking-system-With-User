import { CHART_THEME as DEFAULT_CHART_THEME } from "../../config/chartConfig";

export const formatNumber = (value, decimals = 0) =>
  Number(value ?? 0).toLocaleString(undefined, {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  });

export const formatTooltipDate = (rawDate, dayNumber) => {
  if (!rawDate) return dayNumber ? `Day ${dayNumber}` : "";
  const date = new Date(rawDate);
  return !isNaN(date)
    ? date.toLocaleDateString(undefined, { month: "short", day: "2-digit" })
    : `Day ${dayNumber}`;
};

export const getThemeColors = (type, themeConfig) => {
  const config = themeConfig || DEFAULT_CHART_THEME;
  return config[type] || config.loss;
};

export const filterDataByType = (data, type) => {
  if (!type) return data;
  return data.filter((item) => {
    if (!item || !type) return true;
    const itemType = item.type;
    if (!itemType) return true;
    if (itemType === "mixed") return true;
    return itemType === type;
  });
};

export const transformChartData = (data, { timeframe, locale } = {}) => {
  const isIsoDate = (value) =>
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value);

  return (Array.isArray(data) ? data : []).map((item, index) => {
    const dateString =
      item?.isoDate ||
      item?.date ||
      (isIsoDate(item?.day) ? item.day : null) ||
      null;

    const dateObj = dateString ? new Date(dateString) : null;
    const spendingValue = item?.spending ?? item?.amount ?? item?.total ?? 0;
    const safeSpending = Number.isFinite(spendingValue)
      ? spendingValue
      : Number(spendingValue) || 0;

    const explicitLabel =
      item?.label ||
      item?.bucketLabel ||
      item?.dayLabel ||
      item?.monthLabel ||
      item?.weekLabel ||
      null;

    let xLabel = explicitLabel || item?.day || `#${index + 1}`;

    if (!explicitLabel && dateObj && !Number.isNaN(dateObj.getTime())) {
      if (timeframe === "this_year" || timeframe === "last_year") {
        xLabel = new Intl.DateTimeFormat(locale || undefined, {
          month: "short",
        }).format(dateObj);
      } else if (timeframe === "all_time") {
        xLabel = new Intl.DateTimeFormat(locale || undefined, {
          month: "short",
          year: "numeric",
        }).format(dateObj);
      } else {
        xLabel = dateObj.getDate();
      }
    }

    return {
      xLabel,
      spending: Math.abs(safeSpending),
      date: dateString,
      dateObj: dateObj && !Number.isNaN(dateObj.getTime()) ? dateObj : null,
      type: item?.type || null,
      expenses: Array.isArray(item?.expenses) ? item.expenses : [],
    };
  });
};
