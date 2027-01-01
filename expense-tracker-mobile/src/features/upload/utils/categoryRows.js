import { CATEGORY_DEFAULTS } from "@/domain/categories/category.model";
import { createRowIdFactory } from "./rowIdFactory";

const nextRowId = createRowIdFactory("upload-category");

export function prepareCategoryRows(list = []) {
  return list.map((item, index) => ({
    rowId: nextRowId(),
    displayId: index + 1,
    name: item.name ?? "",
    description: item.description ?? "",
    color: item.color ?? "",
    icon: item.icon ?? "",
    type: String(item.type ?? CATEGORY_DEFAULTS.type).toUpperCase(),
    global: Boolean(item.isGlobal ?? item.global),
  }));
}

export function filterCategoryRows(rows, query = "") {
  const needle = query.trim().toLowerCase();
  if (!needle) return rows;
  return rows.filter(
    (row) =>
      row.name.toLowerCase().includes(needle) || row.description.toLowerCase().includes(needle),
  );
}

export function applyCategoryEdit(rows, rowId, values) {
  return rows.map((row) => (row.rowId === rowId ? { ...row, ...values } : row));
}

export function removeCategoryRow(rows, rowId) {
  return rows.filter((row) => row.rowId !== rowId);
}

export function hasBlankCategoryName(rows) {
  return rows.some((row) => !row.name.trim());
}

export function buildCategoryPayload(rows) {
  return rows.map((row) => ({
    name: row.name.trim(),
    description: row.description.trim(),
    type: row.type || CATEGORY_DEFAULTS.type,
    global: row.global,
    icon: row.icon.trim() || CATEGORY_DEFAULTS.icon,
    color: row.color.trim() || CATEGORY_DEFAULTS.color,
  }));
}
