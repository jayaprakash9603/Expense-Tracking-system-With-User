import { BillImportList } from "@/features/upload/components/bills/BillImportList";
import { PreviewPagination } from "@/features/upload/components/preview/PreviewPagination";
import { PreviewToolbar } from "@/features/upload/components/preview/PreviewToolbar";
import { BILL_SORT_OPTIONS } from "@/features/upload/config/uploadModes";
import { AppSelect } from "@/shared/components/form/AppSelect";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useMoneyFormatter } from "@/shared/hooks/settings/useMoneyFormatter";

const ALL_CATEGORIES = "__all__";

export function BillImportPreview({
  paging,
  categories,
  totalAmount,
  search,
  onSearchChange,
  category,
  onCategoryChange,
  sortKey,
  onSortChange,
}) {
  const { t } = useLanguage();
  const { format } = useMoneyFormatter();

  const categoryOptions = [
    { value: ALL_CATEGORIES, label: t("upload.preview.allCategories") },
    ...categories.map((name) => ({ value: name, label: name })),
  ];
  const sortOptions = BILL_SORT_OPTIONS.map((option) => ({
    value: option.value,
    label: t(option.labelKey),
  }));
  const startIndex = (paging.page - 1) * paging.pageSize;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <div className="min-w-0 flex-1">
          <PreviewToolbar
            value={search}
            onChange={onSearchChange}
            placeholder={t("upload.preview.searchBills")}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 md:flex">
          <AppSelect
            value={category || ALL_CATEGORIES}
            onChange={(value) => onCategoryChange(value === ALL_CATEGORIES ? "" : value)}
            options={categoryOptions}
            placeholder={t("upload.preview.filterCategory")}
            triggerClassName="h-10 md:w-52"
          />
          <AppSelect
            value={sortKey}
            onChange={onSortChange}
            options={sortOptions}
            placeholder={t("upload.preview.sortBills")}
            triggerClassName="h-10 md:w-52"
          />
        </div>
      </div>
      <p className="text-xs tabular-nums text-muted-foreground">
        {t("upload.preview.totalBills", { count: paging.total })} ·{" "}
        {t("upload.preview.totalAmount", { amount: format(totalAmount) })}
      </p>
      {paging.total === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("upload.preview.noBillMatches")}</p>
      ) : (
        <BillImportList bills={paging.pageItems} startIndex={startIndex} />
      )}
      <PreviewPagination paging={paging} showPageSize={false} />
    </section>
  );
}
