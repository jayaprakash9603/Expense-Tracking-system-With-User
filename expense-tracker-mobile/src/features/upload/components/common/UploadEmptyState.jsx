import { Upload } from "lucide-react";

import { cn } from "@/lib/utils";
import { AppButton } from "@/shared/components/form/AppButton";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export function UploadEmptyState({ label, buttonClassName, onUpload }) {
  const { t } = useLanguage();

  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-10 text-center">
      <AppButton
        onClick={onUpload}
        fullWidth={false}
        className={cn(
          "h-12 w-full max-w-xs gap-2 rounded-lg px-6 text-base font-semibold shadow-sm sm:w-auto",
          buttonClassName,
        )}
      >
        <Upload className="h-5 w-5" aria-hidden="true" />
        {label}
      </AppButton>
      <p className="max-w-sm text-sm text-muted-foreground">{t("upload.hint")}</p>
    </section>
  );
}
