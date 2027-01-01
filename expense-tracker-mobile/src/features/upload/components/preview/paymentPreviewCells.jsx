import {
  ColorSwatch,
  GlobalSwitch,
} from "@/features/upload/components/preview/categoryPreviewCells";

export const PAYMENT_PREVIEW_COLUMNS = [
  { key: "displayId", labelKey: "upload.fields.id", width: "minmax(3rem,0.4fr)" },
  { key: "name", labelKey: "upload.fields.name", width: "minmax(8rem,1.2fr)" },
  { key: "type", labelKey: "upload.fields.type", width: "minmax(5rem,0.7fr)" },
  { key: "color", labelKey: "upload.fields.color", width: "minmax(7rem,1fr)" },
  { key: "icon", labelKey: "upload.fields.icon", width: "minmax(5rem,0.6fr)" },
  { key: "description", labelKey: "upload.fields.description", width: "minmax(10rem,2fr)" },
  { key: "global", labelKey: "upload.fields.globalPaymentMethod", width: "minmax(6rem,0.8fr)" },
];

const TYPE_LABEL_KEYS = {
  expense: "upload.types.expense",
  income: "upload.types.income",
  both: "upload.types.both",
};

export function paymentTypeLabel(type, t) {
  const labelKey = TYPE_LABEL_KEYS[type];
  return labelKey ? t(labelKey) : type || "-";
}

export function renderPaymentCell(row, key, t, onToggleGlobal) {
  switch (key) {
    case "type":
      return paymentTypeLabel(row.type, t);
    case "color":
      return <ColorSwatch color={row.color} />;
    case "global":
      return (
        <GlobalSwitch
          checked={row.global}
          label={t("upload.fields.globalPaymentMethod")}
          onChange={onToggleGlobal}
        />
      );
    default:
      return row[key] || "-";
  }
}

export function buildPaymentCardFields(row, t, onToggleGlobal) {
  return [
    { label: t("upload.fields.type"), value: paymentTypeLabel(row.type, t) },
    { label: t("upload.fields.color"), value: <ColorSwatch color={row.color} /> },
    { label: t("upload.fields.icon"), value: row.icon || "-" },
    {
      label: t("upload.fields.globalPaymentMethod"),
      value: (
        <GlobalSwitch
          checked={row.global}
          label={t("upload.fields.globalPaymentMethod")}
          onChange={onToggleGlobal}
        />
      ),
    },
    { label: t("upload.fields.description"), value: row.description || "-", wide: true },
  ];
}
