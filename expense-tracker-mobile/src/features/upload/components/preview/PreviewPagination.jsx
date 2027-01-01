import { ChevronLeft, ChevronRight } from "lucide-react";

import { PREVIEW_PAGE_SIZE_OPTIONS } from "@/features/upload/config/uploadModes";
import { AppButton } from "@/shared/components/form/AppButton";
import { AppSelect } from "@/shared/components/form/AppSelect";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export function PreviewPagination({ paging, showPageSize = true }) {
  const { t } = useLanguage();
  if (paging.total === 0) return null;

  return (
    <div className="flex flex-col gap-3 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
      {showPageSize ? (
        <div className="flex items-center justify-between gap-3 sm:justify-start">
          <span className="text-xs text-muted-foreground">{t("upload.preview.rowsPerPage")}</span>
          <AppSelect
            value={String(paging.pageSize)}
            onChange={(value) => paging.changePageSize(Number(value))}
            options={PREVIEW_PAGE_SIZE_OPTIONS.map(String)}
            triggerClassName="h-9 w-20"
          />
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-2 sm:ml-auto">
        <span className="text-sm tabular-nums text-muted-foreground">
          {t("upload.preview.range", {
            from: paging.rangeStart,
            to: paging.rangeEnd,
            total: paging.total,
          })}
        </span>
        <div className="flex items-center gap-1">
          <AppButton
            intent="ghost"
            density="compact"
            fullWidth={false}
            disabled={paging.page <= 1}
            onClick={() => paging.setPage(paging.page - 1)}
            aria-label={t("upload.actions.previous")}
            className="h-9 w-9 p-0"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </AppButton>
          <span className="min-w-[3.25rem] text-center text-sm tabular-nums">
            {paging.page} / {paging.totalPages}
          </span>
          <AppButton
            intent="ghost"
            density="compact"
            fullWidth={false}
            disabled={paging.page >= paging.totalPages}
            onClick={() => paging.setPage(paging.page + 1)}
            aria-label={t("upload.actions.next")}
            className="h-9 w-9 p-0"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </AppButton>
        </div>
      </div>
    </div>
  );
}
