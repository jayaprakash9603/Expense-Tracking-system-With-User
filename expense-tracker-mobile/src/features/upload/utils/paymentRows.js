import { PAYMENT_METHOD_DEFAULTS } from "@/domain/paymentMethods/paymentMethod.model";
import { createRowIdFactory } from "./rowIdFactory";

const nextRowId = createRowIdFactory("upload-payment");

const toText = (value) => (value === null || value === undefined ? "" : String(value));

export function preparePaymentRows(list = []) {
  return list.map((item, index) => ({
    rowId: nextRowId(),
    displayId: index + 1,
    name: toText(item.name),
    type: toText(item.type || PAYMENT_METHOD_DEFAULTS.type).toLowerCase(),
    description: toText(item.description),
    color: toText(item.color),
    icon: toText(item.icon),
    global: Boolean(item.global ?? item.isGlobal),
  }));
}

export function filterPaymentRows(rows, query = "") {
  const needle = query.trim().toLowerCase();
  if (!needle) return rows;
  return rows.filter(
    (row) =>
      row.name.toLowerCase().includes(needle) || row.description.toLowerCase().includes(needle),
  );
}

export function applyPaymentEdit(rows, rowId, values) {
  return rows.map((row) => (row.rowId === rowId ? { ...row, ...values } : row));
}

export function removePaymentRow(rows, rowId) {
  return rows.filter((row) => row.rowId !== rowId);
}

export function hasBlankPaymentName(rows) {
  return rows.some((row) => !row.name.trim());
}

export function buildPaymentPayload(rows) {
  return rows.map((row) => ({
    name: row.name.trim(),
    type: row.type || PAYMENT_METHOD_DEFAULTS.type,
    description: row.description.trim(),
    color: row.color.trim() || PAYMENT_METHOD_DEFAULTS.color,
    icon: row.icon.trim() || PAYMENT_METHOD_DEFAULTS.icon,
    global: row.global,
  }));
}
