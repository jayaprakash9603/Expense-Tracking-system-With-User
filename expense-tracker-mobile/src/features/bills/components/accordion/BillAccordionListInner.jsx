import { Accordion } from "@/shared/components/app-shadcn";
import { BillAccordionCard } from "@/features/bills/components/accordion/BillAccordionCard";
import { AppPagination } from "@/shared/components/data/AppPagination";
import { cn } from "@/lib/utils";
import { BillAccordionListLoading } from "@/features/bills/components/accordion/BillAccordionListLoading";
import { BILLS_ACCORDION_DESKTOP_HEIGHT_CLASS, BILLS_ACCORDION_PAD_SLOT_MIN_HEIGHT_CLASS } from "@/features/bills/constants/billsAccordionLayout";

const DESKTOP_SCROLL_CLASS = `${BILLS_ACCORDION_DESKTOP_HEIGHT_CLASS} sm:overflow-y-auto sm:overscroll-contain sm:theme-scrollbar sm:pr-1`;

export function BillAccordionListInner({
  t,
  isMobile,
  pageIndex,
  setPageIndex,
  pageSize,
  pageCount,
  total,
  visibleBills,
  padCount,
  loadMoreRef,
  mobileLimit,
  handlePageSizeChange,
  pageSizeOptions,
  onEdit,
  onDelete,
  className,
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      <div className={cn("min-h-0 w-full overflow-visible", !isMobile && DESKTOP_SCROLL_CLASS)}>
        <Accordion type="multiple" className="min-w-0 space-y-3">
          {visibleBills.map((raw) => (
            <BillAccordionCard key={raw.id ?? raw.billId} raw={raw} onEdit={onEdit} onDelete={onDelete} />
          ))}
          {padCount > 0
            ? Array.from({ length: padCount }).map((_, idx) => (
                <div
                  key={`pad-${idx}`}
                  className={`${BILLS_ACCORDION_PAD_SLOT_MIN_HEIGHT_CLASS} shrink-0 rounded-xl border border-border/40 bg-muted/10 pointer-events-none`}
                  aria-hidden="true"
                />
              ))
            : null}
        </Accordion>
        {isMobile && mobileLimit < total ? <div ref={loadMoreRef} className="h-10 w-full" /> : null}
      </div>

      {!isMobile ? (
        <AppPagination
          pageIndex={pageIndex}
          pageSize={pageSize}
          totalItems={total}
          pageSizeOptions={pageSizeOptions}
          onPageChange={setPageIndex}
          onPageSizeChange={handlePageSizeChange}
          pageSummaryText={t("common.tablePageStatus", {
            current: pageIndex + 1,
            total: pageCount,
          })}
          rowsPerPageLabel={t("common.rowsPerPage")}
        />
      ) : null}
    </div>
  );
}

export function BillAccordionListSkeleton({ className }) {
  return <BillAccordionListLoading className={className} />;
}
