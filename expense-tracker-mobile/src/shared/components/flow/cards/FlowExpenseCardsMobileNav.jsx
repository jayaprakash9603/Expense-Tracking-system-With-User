import { ArrowDown, ArrowUp, CalendarDays, ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";
import { FlowExpenseNameSearch } from "@/shared/components/form/FlowExpenseNameSearch";
import { FLOW_PILL_BUTTON_CLASS } from "@/shared/constants/layoutClasses";
import { cn } from "@/lib/utils";

const NAV_ICON_BUTTON_CLASS =
  "h-7 w-7 inline-flex items-center justify-center rounded-full border border-primary/30 text-primary hover:bg-primary/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

export function FlowExpenseCardsMobileNav({ t, nav }) {
  const { months, dates, sort, search } = nav;
  const sortLabel = sort.order === "desc" ? t("common.recentFirst") || "Recent first" : t("common.oldFirst") || "Old first";

  return (
    <div className="sm:hidden flex flex-col gap-1.5">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => months.setSheetOpen(true)}
          className={cn(FLOW_PILL_BUTTON_CLASS, "w-[6.5rem] px-2.5")}
        >
          <span className="truncate">{months.compactLabel}</span>
          <ChevronsUpDown className="h-3.5 w-3.5 shrink-0" />
        </button>

        <div className="flex items-center gap-1 min-w-0 flex-1">
          <button type="button" onClick={dates.onPrev} disabled={!dates.canPrev} className={NAV_ICON_BUTTON_CLASS}>
            <ChevronUp className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => dates.setSheetOpen(true)}
            className="min-w-0 flex-1 text-[0.6875rem] font-semibold text-primary bg-primary/10 border border-primary/30 px-2 py-1 rounded-full inline-flex items-center justify-center gap-1 hover:bg-primary/20 transition-colors"
            aria-label={t("common.selectDate") || "Select date"}
            title={dates.compactLabel || dates.label}
          >
            <CalendarDays className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{dates.compactLabel || dates.label}</span>
          </button>

          <button type="button" onClick={dates.onNext} disabled={!dates.canNext} className={NAV_ICON_BUTTON_CLASS}>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={sort.onToggle}
          className="h-7 w-7 inline-flex items-center justify-center rounded-full border border-primary/30 text-primary bg-primary/10 hover:bg-primary/20 transition-colors"
          aria-label={sortLabel}
          title={sortLabel}
        >
          {sort.order === "desc" ? (
            <ArrowDown className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ArrowUp className="h-3.5 w-3.5 shrink-0" />
          )}
        </button>
      </div>
      {search.show && (
        <div className="w-full">
          <FlowExpenseNameSearch
            options={search.options}
            value={search.value}
            onChange={search.onChange}
            placeholder={t("common.search") || "Search"}
            maxWidth="100%"
            inputHeight="32px"
            className="w-full min-w-0 max-w-none px-2 text-xs font-normal"
          />
        </div>
      )}
    </div>
  );
}
