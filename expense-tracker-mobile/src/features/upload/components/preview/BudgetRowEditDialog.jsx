import { useState } from "react";

import { Label } from "@/components/ui/label";
import { AppButton } from "@/shared/components/form/AppButton";
import { AppInput } from "@/shared/components/form/AppInput";
import { DatePickerField } from "@/shared/components/form/DatePickerField";
import { AppDialog } from "@/shared/components/overlay/AppDialog";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export function BudgetRowEditDialog({ row, onClose, onSave }) {
  const { t } = useLanguage();
  const [values, setValues] = useState(() => ({
    name: row.name,
    description: row.description,
    amount: row.amount,
    startDate: row.startDate,
    endDate: row.endDate,
  }));

  const setField = (key, value) => setValues((current) => ({ ...current, [key]: value }));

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
            amount: String(values.amount).trim(),
          });
        }}
      >
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="upload-budget-name">{t("upload.fields.name")}</Label>
          <AppInput
            id="upload-budget-name"
            value={values.name}
            onChange={(event) => setField("name", event.target.value)}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="upload-budget-description">{t("upload.fields.description")}</Label>
          <AppInput
            id="upload-budget-description"
            value={values.description}
            onChange={(event) => setField("description", event.target.value)}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="upload-budget-amount">{t("upload.fields.amount")}</Label>
          <AppInput
            id="upload-budget-amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            value={values.amount}
            onChange={(event) => setField("amount", event.target.value)}
          />
        </div>
        <DatePickerField
          name="upload-budget-start-date"
          label={t("upload.fields.startDate")}
          value={values.startDate}
          placeholder={t("upload.preview.pickDate")}
          onChange={(date) => setField("startDate", date)}
        />
        <DatePickerField
          name="upload-budget-end-date"
          label={t("upload.fields.endDate")}
          value={values.endDate}
          placeholder={t("upload.preview.pickDate")}
          onChange={(date) => setField("endDate", date)}
        />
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
