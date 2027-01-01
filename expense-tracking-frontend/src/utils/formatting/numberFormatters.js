export function formatCompactNumber(value) {
  if (value === null || value === undefined || isNaN(value)) return "0";
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1e9) return `${sign}${(abs / 1e9).toFixed(1)}B`;
  if (abs >= 1e6) return `${sign}${(abs / 1e6).toFixed(1)}M`;
  if (abs >= 1e4) return `${sign}${(abs / 1e3).toFixed(1)}k`;
  if (abs >= 1e3) return `${sign}${(abs / 1e3).toFixed(0)}k`;
  return abs % 1 === 0
    ? `${sign}${Math.round(abs)}`
    : `${sign}${abs.toFixed(2)}`;
}

export function formatNumberFull(value) {
  if (value === null || value === undefined || isNaN(value)) return "0";
  const num = Number(value);
  if (Number.isInteger(num)) return num.toLocaleString();
  return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export function formatCurrencyCompact(value, currencySymbol = "₹") {
  return `${currencySymbol}${formatCompactNumber(value)}`;
}

export function formatPercent(value, decimals = 2) {
  if (value === null || value === undefined || isNaN(value)) return "0%";
  return `${Number(value).toFixed(decimals)}%`;
}
