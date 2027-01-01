import { createRowIdFactory } from "./rowIdFactory";

const nextRowId = createRowIdFactory("upload-budget");

const toText = (value) => (value === null || value === undefined ? "" : String(value));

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
