import { Copy, Pencil, Trash2 } from "lucide-react";

import { AppButton } from "@/shared/components/form/AppButton";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export function PreviewRowActions({ onEdit, onCopy, onDelete }) {
  const { t } = useLanguage();

  return (
    <div className="flex items-center gap-0.5">
      <AppButton
        intent="ghost"
        density="compact"
        fullWidth={false}
        onClick={onEdit}
        aria-label={t("upload.actions.edit")}
        title={t("upload.actions.edit")}
        className="h-9 w-9 p-0"
      >
        <Pencil className="h-4 w-4" aria-hidden="true" />
      </AppButton>
      {onCopy ? (
        <AppButton
          intent="ghost"
          density="compact"
          fullWidth={false}
          onClick={onCopy}
          aria-label={t("upload.actions.copy")}
          title={t("upload.actions.copy")}
          className="h-9 w-9 p-0"
        >
          <Copy className="h-4 w-4" aria-hidden="true" />
        </AppButton>
      ) : null}
      <AppButton
        intent="ghost"
        density="compact"
        fullWidth={false}
        onClick={onDelete}
        aria-label={t("upload.actions.delete")}
        title={t("upload.actions.delete")}
        className="h-9 w-9 p-0 text-red-600 hover:text-red-700"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </AppButton>
    </div>
  );
}
