import { ArrowLeft } from "lucide-react";

import { AppButton } from "@/shared/components/form/AppButton";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export function UploadPageHeader({ title, onBack }) {
  const { t } = useLanguage();

  return (
    <header className="flex items-center gap-3">
      <AppButton
        intent="ghost"
        density="compact"
        fullWidth={false}
        onClick={onBack}
        aria-label={t("upload.back")}
        className="h-10 w-10 shrink-0 rounded-full p-0"
      >
        <ArrowLeft className="h-5 w-5" aria-hidden="true" />
      </AppButton>
      <h1 className="min-w-0 truncate text-lg font-semibold text-foreground sm:text-xl">{title}</h1>
    </header>
  );
}
