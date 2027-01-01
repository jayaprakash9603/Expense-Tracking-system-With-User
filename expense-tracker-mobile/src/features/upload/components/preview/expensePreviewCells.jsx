import { cn } from "@/lib/utils";

export const EXPENSE_PREVIEW_COLUMNS = [
  { key: "date", labelKey: "upload.fields.date", width: "minmax(6rem,0.9fr)" },
  { key: "name", labelKey: "upload.fields.name", width: "minmax(8rem,1.6fr)" },
  { key: "amount", labelKey: "upload.fields.amount", width: "minmax(6rem,0.9fr)" },
  { key: "type", labelKey: "upload.fields.type", width: "minmax(4.5rem,0.6fr)" },
  { key: "paymentMethod", labelKey: "upload.fields.paymentMethod", width: "minmax(7rem,1fr)" },
  { key: "netAmount", labelKey: "upload.fields.netAmount", width: "minmax(6rem,0.9fr)" },
  { key: "comments", labelKey: "upload.fields.comments", width: "minmax(8rem,1.4fr)" },
  { key: "creditDue", labelKey: "upload.fields.creditDue", width: "minmax(6rem,0.8fr)" },
];

const TYPE_LABEL_KEYS = {
  gain: "upload.types.gain",
  loss: "upload.types.loss",
};

function typeLabel(view, t) {
  const labelKey = TYPE_LABEL_KEYS[view.type];
  return labelKey ? t(labelKey) : view.type || "-";
}

function amountToneClass(view) {
  return view.isGain ? "text-teal-600 dark:text-teal-400" : "text-red-500";
}

export function renderExpenseCell(row, key, t) {
  const { view } = row;
  switch (key) {
    case "amount":
      return <span className={cn("font-medium tabular-nums", amountToneClass(view))}>{view.amount}</span>;
    case "type":
      return typeLabel(view, t);
    case "netAmount":
      return <span className="tabular-nums">{view.netAmount}</span>;
    case "creditDue":
      return (
        <span className={cn("tabular-nums", view.hasCreditDue && "text-red-500")}>{view.creditDue}</span>
      );
    default:
      return view[key];
  }
}

export function buildExpenseCardFields(view, t) {
  return [
    { label: t("upload.fields.amount"), value: view.amount, className: amountToneClass(view) },
    { label: t("upload.fields.type"), value: typeLabel(view, t) },
    { label: t("upload.fields.paymentMethod"), value: view.paymentMethod },
    { label: t("upload.fields.netAmount"), value: view.netAmount },
    { label: t("upload.fields.creditDue"), value: view.creditDue, className: view.hasCreditDue ? "text-red-500" : "" },
    { label: t("upload.fields.comments"), value: view.comments, wide: true },
  ];
}
