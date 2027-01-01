import { formatDate } from "@/shared/utils/format/dateUtils";

export const BUDGET_PREVIEW_COLUMNS = [
  { key: "displayId", labelKey: "upload.fields.id", width: "minmax(3rem,0.4fr)" },
  { key: "name", labelKey: "upload.fields.name", width: "minmax(8rem,1.3fr)" },
  { key: "amount", labelKey: "upload.fields.amount", width: "minmax(6rem,0.9fr)" },
  { key: "startDate", labelKey: "upload.fields.startDate", width: "minmax(6.5rem,0.9fr)" },
  { key: "endDate", labelKey: "upload.fields.endDate", width: "minmax(6.5rem,0.9fr)" },
  { key: "description", labelKey: "upload.fields.description", width: "minmax(10rem,2fr)" },
];

export function budgetAmountText(row, formatMoney) {
  if (row.amount === "") return "-";
  const amount = Number(row.amount);
  return Number.isFinite(amount) ? formatMoney(amount) : "-";
}

export function renderBudgetCell(row, key, formatMoney) {
  switch (key) {
    case "amount":
      return <span className="tabular-nums">{budgetAmountText(row, formatMoney)}</span>;
    case "startDate":
      return formatDate(row.startDate) || "-";
    case "endDate":
      return formatDate(row.endDate) || "-";
    default:
      return row[key] || "-";
  }
}

export function buildBudgetCardFields(row, t, formatMoney) {
  return [
    { label: t("upload.fields.amount"), value: budgetAmountText(row, formatMoney) },
    { label: t("upload.fields.startDate"), value: formatDate(row.startDate) || "-" },
    { label: t("upload.fields.endDate"), value: formatDate(row.endDate) || "-" },
    { label: t("upload.fields.description"), value: row.description || "-", wide: true },
  ];
}
