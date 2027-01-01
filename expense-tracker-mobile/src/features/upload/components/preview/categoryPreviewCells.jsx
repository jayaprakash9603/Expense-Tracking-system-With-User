import { Switch } from "@/shared/components/app-shadcn";

export const CATEGORY_PREVIEW_COLUMNS = [
  { key: "displayId", labelKey: "upload.fields.id", width: "minmax(3rem,0.4fr)" },
  { key: "name", labelKey: "upload.fields.name", width: "minmax(8rem,1.2fr)" },
  { key: "type", labelKey: "upload.fields.type", width: "minmax(5rem,0.7fr)" },
  { key: "color", labelKey: "upload.fields.color", width: "minmax(7rem,1fr)" },
  { key: "icon", labelKey: "upload.fields.icon", width: "minmax(5rem,0.6fr)" },
  { key: "description", labelKey: "upload.fields.description", width: "minmax(10rem,2fr)" },
  { key: "global", labelKey: "upload.fields.global", width: "minmax(5rem,0.7fr)" },
];

const TYPE_LABEL_KEYS = {
  EXPENSE: "upload.types.expense",
  INCOME: "upload.types.income",
  BOTH: "upload.types.both",
};

export function categoryTypeLabel(type, t) {
  const labelKey = TYPE_LABEL_KEYS[type];
  return labelKey ? t(labelKey) : type;
}

export function ColorSwatch({ color }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden="true"
        className="inline-block h-3.5 w-3.5 shrink-0 rounded-sm border border-border"
        style={{ background: color || "#999999" }}
      />
      <span className="truncate">{color || "-"}</span>
    </span>
  );
}

export function GlobalSwitch({ checked, label, onChange }) {
  return <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />;
}

export function renderCategoryCell(row, key, t, onToggleGlobal) {
  switch (key) {
    case "type":
      return categoryTypeLabel(row.type, t);
    case "color":
      return <ColorSwatch color={row.color} />;
    case "global":
      return (
        <GlobalSwitch checked={row.global} label={t("upload.fields.global")} onChange={onToggleGlobal} />
      );
    default:
      return row[key] || "-";
  }
}

export function buildCategoryCardFields(row, t, onToggleGlobal) {
  return [
    { label: t("upload.fields.type"), value: categoryTypeLabel(row.type, t) },
    { label: t("upload.fields.color"), value: <ColorSwatch color={row.color} /> },
    { label: t("upload.fields.icon"), value: row.icon || "-" },
    {
      label: t("upload.fields.global"),
      value: <GlobalSwitch checked={row.global} label={t("upload.fields.global")} onChange={onToggleGlobal} />,
    },
    { label: t("upload.fields.description"), value: row.description || "-", wide: true },
  ];
}
