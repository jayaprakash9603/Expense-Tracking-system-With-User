let rowSequence = 0;

function nextRowId() {
  rowSequence += 1;
  return `upload-budget-${rowSequence}`;
}

const toText = (value) => (value === null || value === undefined ? "" : String(value));

// Rows are kept as text so the edit inputs stay controlled while the user types.
export function prepareBudgetRows(list = []) {
  return list.map((item, index) => ({
    rowId: nextRowId(),
    displayId: index + 1,
    name: toText(item.name),
    description: toText(item.description),
    amount: toText(item.amount),
    startDate: toText(item.startDate),
    endDate: toText(item.endDate),
  }));
}

export function filterBudgetRows(rows, query = "") {
  const needle = query.trim().toLowerCase();
  if (!needle) return rows;
  return rows.filter(
    (row) =>
      row.name.toLowerCase().includes(needle) || row.description.toLowerCase().includes(needle),
  );
}

export function applyBudgetEdit(rows, rowId, values) {
  return rows.map((row) => (row.rowId === rowId ? { ...row, ...values } : row));
}

export function removeBudgetRow(rows, rowId) {
  return rows.filter((row) => row.rowId !== rowId);
}

// Mirrors the backend rules: a name, a positive amount and a start date on or before the end date.
export function isValidBudgetRow(row) {
  const amount = Number(row.amount);
  return (
    row.name.trim() !== "" &&
    Number.isFinite(amount) &&
    amount > 0 &&
    row.startDate !== "" &&
    row.endDate !== "" &&
    row.startDate <= row.endDate
  );
}

export function hasInvalidBudgetRow(rows) {
  return rows.some((row) => !isValidBudgetRow(row));
}

export function buildBudgetPayload(rows) {
  return rows.map((row) => ({
    name: row.name.trim(),
    description: row.description.trim(),
    amount: Number(row.amount),
    startDate: row.startDate,
    endDate: row.endDate,
  }));
}
