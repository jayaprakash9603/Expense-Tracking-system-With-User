import { useState } from "react";

import { PAYMENT_METHOD_TYPES } from "@/domain/paymentMethods/paymentMethod.model";
import { paymentTypeLabel } from "@/features/upload/components/preview/paymentPreviewCells";
import { Label, Switch } from "@/shared/components/app-shadcn";
import { AppButton } from "@/shared/components/form/AppButton";
import { AppInput } from "@/shared/components/form/AppInput";
import { AppSelect } from "@/shared/components/form/AppSelect";
import { AppDialog } from "@/shared/components/overlay/AppDialog";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export function PaymentRowEditDialog({ row, onClose, onSave }) {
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
  const typeOptions = PAYMENT_METHOD_TYPES.map((type) => ({
    value: type,
    label: paymentTypeLabel(type, t),
  }));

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
          <Label htmlFor="upload-payment-name">{t("upload.fields.name")}</Label>
          <AppInput
            id="upload-payment-name"
            value={values.name}
            onChange={(event) => setField("name", event.target.value)}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="upload-payment-description">{t("upload.fields.description")}</Label>
          <AppInput
            id="upload-payment-description"
            value={values.description}
            onChange={(event) => setField("description", event.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="upload-payment-color">{t("upload.fields.color")}</Label>
          <AppInput
            id="upload-payment-color"
            placeholder="#14b8a6"
            value={values.color}
            onChange={(event) => setField("color", event.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="upload-payment-icon">{t("upload.fields.icon")}</Label>
          <AppInput
            id="upload-payment-icon"
            value={values.icon}
            onChange={(event) => setField("icon", event.target.value)}
          />
        </div>
        <AppSelect
          name="upload-payment-type"
          label={t("upload.fields.type")}
          value={values.type}
          options={typeOptions}
          onChange={(type) => setField("type", type)}
        />
        <div className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2">
          <Label htmlFor="upload-payment-global">{t("upload.fields.globalPaymentMethod")}</Label>
          <Switch
            id="upload-payment-global"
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
