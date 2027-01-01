import { buildDemoExpenseWorkbookBlob } from "@/infrastructure/demo/domain/demoExpenseImport";
import { mapExpenseOut } from "@/infrastructure/demo/handlers/demoEntityHelpers";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function dateOnly(value) {
  return String(value || "").split("T")[0];
}

function monthlyTotals(store, year) {
  const totals = new Array(MONTH_LABELS.length).fill(0);
  const prefix = `${year}-`;
  for (const e of store.expenses) {
    const d = dateOnly(e.date);
    if (!d.startsWith(prefix)) continue;
    totals[Number(d.slice(5, 7)) - 1] += Number(e.amount) || 0;
  }
  return {
    labels: MONTH_LABELS,
    datasets: [{ label: "Expenses", data: totals }],
  };
}

function previousExpenseByName(store, name, date) {
  const needle = decodeURIComponent(name).trim().toLowerCase();
  const target = dateOnly(date);
  const matches = store.expenses
    .filter((e) => String(e.name || "").trim().toLowerCase() === needle && dateOnly(e.date) < target)
    .sort((a, b) => dateOnly(b.date).localeCompare(dateOnly(a.date)));
  return matches[0] ?? null;
}

function tryMonthlyAndPrevious(ctx) {
  const { method, path, store, config, resolveDemoData } = ctx;
  const params = config?.params && typeof config.params === "object" ? config.params : {};

  if (method === "GET" && path === "/api/expenses/monthly") {
    const year = Number(params.year) || new Date().getFullYear();
    return resolveDemoData(monthlyTotals(store, year));
  }

  const previous = path.match(/^\/api\/expenses\/before\/([^/]+)\/([^/]+)$/);
  if (method === "GET" && previous) {
    const found = previousExpenseByName(store, previous[1], previous[2]);
    return resolveDemoData(found ? mapExpenseOut(found, store.categories) : null);
  }

  return null;
}

function tryDateRangeAndExport(ctx) {
  const { method, path, store, config, resolveDemoData, rejectDemoHttp } = ctx;
  const params = config?.params && typeof config.params === "object" ? config.params : {};

  if (method === "GET" && path === "/api/expenses/fetch-expenses-by-date") {
    const from = dateOnly(params.from);
    const to = dateOnly(params.to);
    if (!from || !to) return rejectDemoHttp(400, "from and to are required");
    const rows = store.expenses.filter((e) => {
      const d = dateOnly(e.date);
      return d >= from && d <= to;
    });
    return resolveDemoData(rows);
  }

  if (method === "GET" && path === "/api/expenses/export") {
    return resolveDemoData(buildDemoExpenseWorkbookBlob(store.expenses));
  }

  return null;
}

export function tryDemoExpenseReadRoutes(ctx) {
  return tryMonthlyAndPrevious(ctx) || tryDateRangeAndExport(ctx) || null;
}
