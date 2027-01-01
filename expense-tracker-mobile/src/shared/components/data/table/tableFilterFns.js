function normalizeText(value) {
  return String(value ?? "").trim().toLowerCase();
}

function parseNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function matchesText(value, filter) {
  const operator = filter?.operator || "contains";
  const left = normalizeText(value);
  const right = normalizeText(filter?.value);
  if (!right) return true;
  if (operator === "contains") return left.includes(right);
  if (operator === "notContains") return !left.includes(right);
  if (operator === "equals") return left === right;
  if (operator === "startsWith") return left.startsWith(right);
  if (operator === "endsWith") return left.endsWith(right);
  if (operator === "neq") return left !== right;
  return true;
}

function matchesNumber(value, filter) {
  const operator = filter?.operator || "equals";
  const left = parseNumber(value);
  const right = parseNumber(filter?.value);
  if (left == null || right == null) return false;
  if (operator === "equals") return left === right;
  if (operator === "gt") return left > right;
  if (operator === "lt") return left < right;
  if (operator === "gte") return left >= right;
  if (operator === "lte") return left <= right;
  if (operator === "neq") return left !== right;
  return true;
}

function toDateOnlyKey(date) {
  return date.toISOString().split("T")[0];
}

function matchesDate(value, filter) {
  const operator = filter?.operator || "equals";
  const left = parseDate(value);
  if (!left) return false;

  if (operator === "range") {
    const from = parseDate(filter?.value?.from);
    const to = parseDate(filter?.value?.to);
    if (from && left < from) return false;
    if (to && left > to) return false;
    return true;
  }

  const right = parseDate(filter?.value);
  if (!right) return false;
  if (operator === "equals") return toDateOnlyKey(left) === toDateOnlyKey(right);
  if (operator === "before") return left < right;
  if (operator === "after") return left > right;
  if (operator === "neq") return toDateOnlyKey(left) !== toDateOnlyKey(right);
  return true;
}

export function advancedColumnFilterFn(row, columnId, filter) {
  if (!filter) return true;
  const filterType = filter?.type || "text";
  const value = row.getValue(columnId);
  if (filterType === "number") return matchesNumber(value, filter);
  if (filterType === "date") return matchesDate(value, filter);
  return matchesText(value, filter);
}
