import dayjs from "dayjs";

export function countBudgetsByStatus(items, now = new Date()) {
  let active = 0;
  items.forEach((b) => {
    if (new Date(b.endDate) >= now) active += 1;
  });
  return { activeItemsCount: active, expiredItemsCount: items.length - active };
}

function matchesStatusTab(budget, activeTab, now) {
  if (activeTab === "active") return new Date(budget.endDate) >= now;
  if (activeTab === "expired") return new Date(budget.endDate) < now;
  return true;
}

function coversDate(budget, filterDate) {
  const fDate = dayjs(filterDate);
  const start = dayjs(budget.startDate);
  const end = dayjs(budget.endDate);
  return (
    (start.isBefore(fDate, "day") || start.isSame(fDate, "day")) &&
    (end.isAfter(fDate, "day") || end.isSame(fDate, "day"))
  );
}

export function filterBudgetItems(items, { activeTab, filterDate }, now = new Date()) {
  const byStatus = items.filter((b) => matchesStatusTab(b, activeTab, now));
  if (!filterDate) return byStatus;
  return byStatus.filter((b) => coversDate(b, filterDate));
}
