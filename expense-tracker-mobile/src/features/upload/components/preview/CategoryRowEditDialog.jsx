import { useState } from "react";

import { CATEGORY_TYPES } from "@/domain/categories/category.model";
import { categoryTypeLabel } from "@/features/upload/components/preview/categoryPreviewCells";
import { Label, Switch } from "@/shared/components/app-shadcn";
import { AppButton } from "@/shared/components/form/AppButton";
import { AppInput } from "@/shared/components/form/AppInput";
import { AppSelect } from "@/shared/components/form/AppSelect";
import { AppDialog } from "@/shared/components/overlay/AppDialog";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export function CategoryRowEditDialog({ row, onClose, onSave }) {
  const { t } = useLanguage();
  const [values, setValues] = useState(() => ({
    name: row.name,
    description: row.description,
    color: row.color,
    icon: row.icon,
    type: row.type,
    global: row.global,
  }));

  const setField = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const typeOptions = CATEGORY_TYPES.map((type) => ({ value: type, label: categoryTypeLabel(type, t) }));

  return (
    <AppDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={t("upload.fields.editRow")}
      description={t("upload.dialog.editDescription")}
      size="md"
    >
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          onSave({
            ...values,
            name: values.name.trim(),
            description: values.description.trim(),
            color: values.color.trim(),
            icon: values.icon.trim(),
          });
        }}
      >
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="upload-category-name">{t("upload.fields.name")}</Label>
          <AppInput
            id="upload-category-name"
            value={values.name}
            onChange={(event) => setField("name", event.target.value)}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="upload-category-description">{t("upload.fields.description")}</Label>
          <AppInput
            id="upload-category-description"
            value={values.description}
            onChange={(event) => setField("description", event.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="upload-category-color">{t("upload.fields.color")}</Label>
          <AppInput
            id="upload-category-color"
            placeholder="#14b8a6"
            value={values.color}
            onChange={(event) => setField("color", event.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="upload-category-icon">{t("upload.fields.icon")}</Label>
          <AppInput
            id="upload-category-icon"
            value={values.icon}
            onChange={(event) => setField("icon", event.target.value)}
          />
        </div>
        <AppSelect
          name="upload-category-type"
          label={t("upload.fields.type")}
          value={values.type}
          options={typeOptions}
          onChange={(type) => setField("type", type)}
        />
        <div className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2">
          <Label htmlFor="upload-category-global">{t("upload.fields.global")}</Label>
          <Switch
            id="upload-category-global"
            checked={values.global}
            onCheckedChange={(checked) => setField("global", checked)}
          />
        </div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <AppButton intent="accent" fullWidth={false} onClick={onClose}>
            {t("upload.actions.cancel")}
          </AppButton>
          <AppButton type="submit" fullWidth={false}>
            {t("upload.actions.saveRow")}
          </AppButton>
        </div>
      </form>
    </AppDialog>
  );
}
