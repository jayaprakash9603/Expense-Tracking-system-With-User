import { cn } from "@/lib/utils";
import {
  BILLS_ACCORDION_DEFAULT_PAGE_SIZE,
  BILLS_ACCORDION_DESKTOP_HEIGHT_CLASS,
  BILLS_ACCORDION_SLOT_HEIGHT_CLASS,
} from "@/features/bills/constants/billsAccordionLayout";

export function BillAccordionListLoading({ className }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      <div className={cn("space-y-3 sm:overflow-hidden", BILLS_ACCORDION_DESKTOP_HEIGHT_CLASS)}>
        {Array.from({ length: BILLS_ACCORDION_DEFAULT_PAGE_SIZE }).map((_, i) => (
          <div
            key={i}
            className={cn(BILLS_ACCORDION_SLOT_HEIGHT_CLASS, "shrink-0 skeleton-shimmer rounded-xl border border-border bg-muted/40")}
          />
        ))}
      </div>
    </div>
  );
}
