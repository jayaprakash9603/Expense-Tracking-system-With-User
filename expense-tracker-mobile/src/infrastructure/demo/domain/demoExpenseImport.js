import { formatLocalDateKey } from "@/shared/utils/format/localDateKey";
import * as XLSX from "xlsx";

const HEADER_ALIASES = {
  date: ["Date", "Transaction Date", "Day"],
  amount: ["Amount", "Amt", "Value", "Price"],
  expenseName: ["Expense Name", "Description", "Name", "Expense"],
  type: ["Type"],
  paymentMethod: ["Payment Method", "Payment", "Method"],
  netAmount: ["Net Amount", "Net"],
  comments: ["Comments", "Comment", "Notes", "Remark"],
  creditDue: ["Credit Due", "Credit_Due", "CreditDue", "Credit"],
  categoryId: ["ExpenseCategory ID", "Category_Id", "CategoryId"],
  categoryName: ["ExpenseCategory Name", "ExpenseCategory", "CategoryName"],
};

const EXPORT_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function normalizeHeader(value) {
  return String(value ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function buildColumnIndex(headerRow) {
  const normalized = headerRow.map(normalizeHeader);
  return Object.fromEntries(
    Object.entries(HEADER_ALIASES).map(([field, aliases]) => {
      const index = aliases
        .map((alias) => normalized.indexOf(normalizeHeader(alias)))
        .find((i) => i >= 0);
      return [field, index ?? -1];
    }),
  );
}


function toIsoDate(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return formatLocalDateKey(value);
  const parsed = new Date(String(value ?? "").trim());
  return Number.isNaN(parsed.getTime()) ? "" : formatLocalDateKey(parsed);
}

function toNumber(value) {
  const n = Number(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function resolveCategory(store, rawId, rawName) {
  const idText = String(rawId ?? "").trim();
  const nameText = String(rawName ?? "").trim().toLowerCase();
  return (store.categories || []).find(
    (c) =>
      (idText && String(c.id) === idText) ||
      (nameText && String(c.name || "").trim().toLowerCase() === nameText),
  );
}

function rowToExpense(row, index, cols, store) {
  const cell = (field) => (cols[field] >= 0 ? row[cols[field]] : "");
  const amount = toNumber(cell("amount"));
  const category = resolveCategory(store, cell("categoryId"), cell("categoryName"));
  return {
    id: index,
    date: toIsoDate(cell("date")),
    categoryId: category?.id ?? "",
    categoryName: category?.name ?? String(cell("categoryName") ?? ""),
    budgetIds: [],
    includeInBudget: false,
    expense: {
      id: index,
      expenseName: String(cell("expenseName") ?? "").trim() || "Expense",
      amount,
      netAmount: cell("netAmount") === "" ? amount : toNumber(cell("netAmount")),
      type: String(cell("type") ?? "").trim() || "NEED",
      paymentMethod: String(cell("paymentMethod") ?? "").trim() || "CASH",
      comments: String(cell("comments") ?? "").trim(),
      creditDue: toNumber(cell("creditDue")),
    },
  };
}

export function parseDemoExpenseWorkbook(arrayBuffer, store) {
  const workbook = XLSX.read(arrayBuffer, { type: "array", cellDates: true });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) return [];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "", raw: true });
  if (rows.length < 2) return [];
  const cols = buildColumnIndex(rows[0]);
  return rows
    .slice(1)
    .filter((row) => row.some((cell) => String(cell).trim() !== ""))
    .map((row, i) => rowToExpense(row, i + 1, cols, store));
}

export function buildDemoExpenseWorkbookBlob(expenses) {
  const rows = expenses.map((e) => ({
    Date: e.date,
    Name: e.name,
    Amount: e.amount,
    Category: e.categoryName || e.category || "",
    "Payment Method": e.paymentMethod,
    Type: e.type,
    Comments: e.comments,
  }));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), "Expenses");
  const buffer = XLSX.write(workbook, { type: "array", bookType: "xlsx" });
  return new Blob([buffer], { type: EXPORT_MIME });
}
