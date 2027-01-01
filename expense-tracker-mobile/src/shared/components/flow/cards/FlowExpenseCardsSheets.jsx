import { ChevronDown, ChevronUp } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const SHEET_NAV_BUTTON_CLASS =
  "h-8 w-8 inline-flex items-center justify-center rounded-full border border-primary/30 text-primary hover:bg-primary/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

function MonthSheet({ t, months }) {
  return (
    <Sheet open={months.sheetOpen} onOpenChange={months.setSheetOpen}>
      <SheetContent side="bottom" className="rounded-t-2xl px-4 pb-safe-bottom">
        <SheetHeader>
          <SheetTitle>{t("common.selectMonth") || "Select month"}</SheetTitle>
        </SheetHeader>
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between rounded-lg border px-3 py-2">
            <button type="button" onClick={months.onSheetPrev} disabled={!months.canPrev} className={SHEET_NAV_BUTTON_CLASS}>
              <ChevronUp className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold text-primary">{months.compactLabel}</span>
            <button type="button" onClick={months.onSheetNext} disabled={!months.canNext} className={SHEET_NAV_BUTTON_CLASS}>
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-[50vh] overflow-y-auto theme-scrollbar pr-1 space-y-1">
            {months.groups.map((month) => (
              <button
                key={month.monthKey}
                type="button"
                onClick={() => months.onSelect(month.monthKey)}
                className={cn(
                  "w-full text-left text-sm rounded-md px-3 py-2 transition-colors",
                  month.monthKey === months.activeKey ? "bg-primary text-primary-foreground" : "hover:bg-accent",
                )}
              >
                {month.label}
              </button>
            ))}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function DateSheet({ t, dates }) {
  return (
    <Sheet open={dates.sheetOpen} onOpenChange={dates.setSheetOpen}>
      <SheetContent side="bottom" className="rounded-t-2xl px-3 pb-safe-bottom">
        <SheetHeader>
          <SheetTitle>{t("common.selectDate") || "Select date"}</SheetTitle>
        </SheetHeader>
        <div className="mt-3 mb-2 flex items-center justify-between rounded-lg border px-3 py-2">
          <button type="button" onClick={dates.onPrev} disabled={!dates.canPrev} className={SHEET_NAV_BUTTON_CLASS}>
            <ChevronUp className="h-4 w-4" />
          </button>
          <span className="text-sm font-semibold text-primary">{dates.compactLabel || dates.label}</span>
          <button type="button" onClick={dates.onNext} disabled={!dates.canNext} className={SHEET_NAV_BUTTON_CLASS}>
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4 flex justify-center">
          <Calendar
            mode="single"
            selected={dates.selected || undefined}
            onSelect={dates.onSelect}
            defaultMonth={dates.defaultMonth}
            disabled={dates.isDisabled}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function FlowExpenseCardsSheets({ t, nav }) {
  return (
    <>
      <MonthSheet t={t} months={nav.months} />
      <DateSheet t={t} dates={nav.dates} />
    </>
  );
}
