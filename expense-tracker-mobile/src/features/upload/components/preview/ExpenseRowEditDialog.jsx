import { useState } from "react";

import { Label } from "@/components/ui/label";
import { EXPENSE_TYPE_VALUES } from "@/features/upload/config/uploadModes";
import { getExpenseFormValues } from "@/features/upload/utils/expenseRows";
import { AppButton } from "@/shared/components/form/AppButton";
import { AppInput } from "@/shared/components/form/AppInput";
import { AppSelect } from "@/shared/components/form/AppSelect";
import { DatePickerField } from "@/shared/components/form/DatePickerField";
import { AppDialog } from "@/shared/components/overlay/AppDialog";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

const AMOUNT_FIELDS = [
  { key: "amount", labelKey: "upload.fields.amount" },
  { key: "netAmount", labelKey: "upload.fields.netAmount" },
  { key: "creditDue", labelKey: "upload.fields.creditDue" },
];

const TEXT_FIELDS = [
  { key: "expenseName", labelKey: "upload.fields.name" },
  { key: "paymentMethod", labelKey: "upload.fields.paymentMethod" },
  { key: "comments", labelKey: "upload.fields.comments" },
];

export function ExpenseRowEditDialog({ entry, onClose, onSave }) {
  const { t } = useLanguage();
  const [values, setValues] = useState(() => getExpenseFormValues(entry));

  const setField = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const typeOptions = EXPENSE_TYPE_VALUES.map((value) => ({
    value,
    label: t(`upload.types.${value}`),
  }));

  return (
    <AppDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={t("upload.fields.editRow")}
      description={t("upload.dialog.editDescription")}
      size="lg"
    >
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(values);
        }}
      >
        <DatePickerField
          name="upload-expense-date"
          label={t("upload.fields.date")}
          value={values.date}
          placeholder={t("upload.preview.pickDate")}
          onChange={(date) => setField("date", date)}
        />
        <AppSelect
          name="upload-expense-type"
          label={t("upload.fields.type")}
          value={values.type}
          options={typeOptions}
          placeholder={t("upload.fields.type")}
          onChange={(type) => setField("type", type)}
        />
        {TEXT_FIELDS.map((field) => (
          <div key={field.key} className={field.key === "comments" ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
            <Label htmlFor={`upload-expense-${field.key}`}>{t(field.labelKey)}</Label>
            <AppInput
              id={`upload-expense-${field.key}`}
              value={values[field.key]}
              onChange={(event) => setField(field.key, event.target.value)}
            />
          </div>
        ))}
        {AMOUNT_FIELDS.map((field) => (
          <div key={field.key} className="space-y-1.5">
            <Label htmlFor={`upload-expense-${field.key}`}>{t(field.labelKey)}</Label>
            <AppInput
              id={`upload-expense-${field.key}`}
              type="number"
              inputMode="decimal"
              step="0.01"
              value={values[field.key]}
              onChange={(event) => setField(field.key, event.target.value)}
            />
          </div>
        ))}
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
