export function toInputDate(value) {
  if (value instanceof Date) return value;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
  }
  return new Date(value);
}

export function toDateKey(value) {
  const date = toInputDate(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey) {
  if (!dateKey) return null;
  const [year, month, day] = dateKey.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

export function formatDateDisplay(dateInput) {
  const d = toInputDate(dateInput);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatDateCompact(dateInput) {
  const d = toInputDate(dateInput);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
}

export function extractMonthKey(dateKey) {
  if (!dateKey || dateKey.length < 7) return "";
  return dateKey.slice(0, 7);
}

export function formatMonthLabel(monthKey, compact = false) {
  if (!monthKey) return "";
  const [year, month] = monthKey.split("-").map(Number);
  if (!year || !month) return "";
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString("en-US", {
    month: compact ? "short" : "long",
    year: "numeric",
  });
}

export function groupExpensesByDate(expenses, sortOrder) {
  const groups = {};

  expenses.forEach((exp) => {
    const dateKey = toDateKey(exp.date || "");
    if (!dateKey) return;
    if (!groups[dateKey]) {
      groups[dateKey] = {
        displayDate: formatDateDisplay(dateKey),
        expenses: [],
      };
    }
    groups[dateKey].expenses.push(exp);
  });

  const sortedKeys = Object.keys(groups).sort((a, b) =>
    sortOrder === "desc" ? b.localeCompare(a) : a.localeCompare(b),
  );

  return sortedKeys.map((key) => ({
    dateKey: key,
    ...groups[key],
  }));
}

export function buildMonthGroups(dateGroups) {
  const monthMap = new Map();

  dateGroups.forEach((group) => {
    const monthKey = extractMonthKey(group.dateKey);
    if (!monthKey) return;

    if (!monthMap.has(monthKey)) {
      monthMap.set(monthKey, {
        monthKey,
        label: formatMonthLabel(monthKey),
        dateKeys: [],
      });
    }

    monthMap.get(monthKey).dateKeys.push(group.dateKey);
  });

  return Array.from(monthMap.values());
}
