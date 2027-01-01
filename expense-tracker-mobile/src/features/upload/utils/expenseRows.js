const DETAIL_KEYS = [
  "expenseName",
  "amount",
  "type",
  "paymentMethod",
  "netAmount",
  "comments",
  "creditDue",
];
const NUMERIC_KEYS = ["amount", "netAmount", "creditDue"];

let clientSequence = 0;

function nextClientId() {
  clientSequence += 1;
  return `upload-expense-${clientSequence}`;
}

function copyEntry(entry) {
  return { ...entry, expense: { ...(entry.expense ?? {}) } };
}

function toInputValue(value) {
  return value === null || value === undefined ? "" : String(value);
}

function toStoredValue(key, value) {
  if (!NUMERIC_KEYS.includes(key)) return value;
  if (value === "" || value === null || value === undefined) return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function getExpenseRowKey(entry) {
  return entry.id ?? entry.__clientId;
}

export function prepareExpenseEntries(list = []) {
  return list.map((item) => {
    const entry = copyEntry(item);
    if (entry.id == null) entry.__clientId = nextClientId();
    return entry;
  });
}

export function getExpenseFormValues(entry) {
  const details = entry.expense ?? {};
  return {
    date: entry.date ?? "",
    expenseName: details.expenseName ?? "",
    amount: toInputValue(details.amount),
    type: String(details.type ?? "").toLowerCase(),
    paymentMethod: details.paymentMethod ?? "",
    netAmount: toInputValue(details.netAmount),
    comments: details.comments ?? "",
    creditDue: toInputValue(details.creditDue),
  };
}

export function applyExpenseFormValues(entry, values) {
  const next = copyEntry(entry);
  next.date = values.date;
  DETAIL_KEYS.forEach((key) => {
    next.expense[key] = toStoredValue(key, values[key]);
  });
  return next;
}

export function duplicateExpenseEntry(entry) {
  const copy = copyEntry(entry);
  delete copy.id;
  copy.__clientId = nextClientId();
  return copy;
}

export function buildExpensePayload(entries) {
  return entries.map((entry) => {
    const payload = { ...entry };
    delete payload.__clientId;
    return payload;
  });
}

export function filterExpenseEntries(entries, query = "") {
  const needle = query.trim().toLowerCase();
  if (!needle) return entries;
  return entries.filter((entry) =>
    [entry.expense?.expenseName, entry.expense?.paymentMethod, entry.expense?.comments].some((value) =>
      String(value ?? "").toLowerCase().includes(needle),
    ),
  );
}
