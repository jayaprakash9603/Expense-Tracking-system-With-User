import { AppButton } from "@/shared/components/form/AppButton";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

/**
 * Cancel (red) and Save (blue) bar from the web upload preview.
 * Sticks to the bottom of the scroll area on phones and sits inline on larger screens.
 */
export function UploadActionBar({ onCancel, onSave, isSaving, disabled }) {
  const { t } = useLanguage();

  return (
    <div className="sticky bottom-0 z-10 -mx-3 mt-4 grid grid-cols-2 gap-3 border-t border-border bg-background/95 px-3 py-3 backdrop-blur md:static md:mx-0 md:flex md:justify-end md:border-0 md:bg-transparent md:p-0">
      <AppButton
        onClick={onCancel}
        disabled={isSaving}
        className="h-11 bg-red-600 text-white hover:bg-red-700 md:h-10 md:w-auto md:px-8"
      >
        {t("upload.actions.cancel")}
      </AppButton>
      <AppButton
        onClick={onSave}
        isLoading={isSaving}
        disabled={disabled}
        className="h-11 bg-blue-600 text-white hover:bg-blue-700 md:h-10 md:w-auto md:px-8"
      >
        {t("upload.actions.save")}
      </AppButton>
    </div>
  );
}
