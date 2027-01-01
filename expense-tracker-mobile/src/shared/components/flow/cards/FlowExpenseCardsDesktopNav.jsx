import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FlowExpenseNameSearch } from "@/shared/components/form/FlowExpenseNameSearch";
import { FLOW_PILL_BUTTON_CLASS } from "@/shared/constants/layoutClasses";
import { cn } from "@/lib/utils";

const DESKTOP_NAV_ICON_BUTTON_CLASS =
  "h-6 w-6 sm:h-7 sm:w-7 inline-flex items-center justify-center rounded-full border border-primary/30 text-primary hover:bg-primary/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

function MonthPickerPopover({ months }) {
  return (
    <Popover open={months.pickerOpen} onOpenChange={months.setPickerOpen}>
      <PopoverTrigger asChild>
        <button type="button" className={cn(FLOW_PILL_BUTTON_CLASS, "max-w-[9.375rem] sm:max-w-[11.875rem] px-3")}>
          <span className="truncate">{months.label}</span>
          <ChevronsUpDown className="h-3.5 w-3.5 shrink-0" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={6} className="w-[13.75rem] p-2">
        <div className="max-h-[15rem] overflow-y-auto theme-scrollbar pr-1 space-y-1">
          {months.groups.map((month) => (
            <button
              key={month.monthKey}
              type="button"
              onClick={() => months.onSelect(month.monthKey)}
              className={cn(
                "w-full text-left text-sm rounded-md px-2.5 py-2 transition-colors",
                month.monthKey === months.activeKey ? "bg-primary text-primary-foreground" : "hover:bg-accent",
              )}
            >
              {month.label}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function DatePickerPopover({ dates }) {
  return (
    <Popover open={dates.pickerOpen} onOpenChange={dates.setPickerOpen}>
      <PopoverTrigger asChild>
        <button type="button" className={cn(FLOW_PILL_BUTTON_CLASS, "max-w-[8.75rem] sm:max-w-[10.625rem] px-3")}>
          <span className="truncate">{dates.label}</span>
          <ChevronsUpDown className="h-3.5 w-3.5 shrink-0" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="center" sideOffset={6} className="w-auto p-0">
        <Calendar
          mode="single"
          selected={dates.selected || undefined}
          onSelect={dates.onSelect}
          defaultMonth={dates.defaultMonth}
          disabled={dates.isDisabled}
        />
      </PopoverContent>
    </Popover>
  );
}

export function FlowExpenseCardsDesktopNav({ t, nav }) {
  const { months, dates, sort, search } = nav;

  return (
    <div className="hidden sm:grid grid-cols-[1fr_auto_1fr] items-center gap-2">
      <div className="flex items-center gap-1 min-w-0">
        <button type="button" onClick={months.onPrev} disabled={!months.canPrev} className={DESKTOP_NAV_ICON_BUTTON_CLASS}>
          <ChevronUp className="h-3.5 w-3.5" />
        </button>
        <MonthPickerPopover months={months} />
        <button type="button" onClick={months.onNext} disabled={!months.canNext} className={DESKTOP_NAV_ICON_BUTTON_CLASS}>
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex items-center gap-1 justify-self-center">
        <button type="button" onClick={dates.onPrev} disabled={!dates.canPrev} className={DESKTOP_NAV_ICON_BUTTON_CLASS}>
          <ChevronUp className="h-3.5 w-3.5" />
        </button>
        <DatePickerPopover dates={dates} />
        <button type="button" onClick={dates.onNext} disabled={!dates.canNext} className={DESKTOP_NAV_ICON_BUTTON_CLASS}>
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="justify-self-end flex items-center gap-3 lg:gap-4 min-w-0">
        {search.show && (
          <FlowExpenseNameSearch
            options={search.options}
            value={search.value}
            onChange={search.onChange}
            placeholder={t("common.search") || "Search"}
            maxWidth="300px"
            inputHeight="32px"
            className="w-full min-w-[150px] md:min-w-[200px] lg:min-w-[250px] max-w-[300px] px-2 text-xs font-normal"
          />
        )}
        <button
          type="button"
          onClick={sort.onToggle}
          className="flex items-center gap-1.5 text-xs font-semibold text-primary bg-primary/10 border border-primary/30 px-3 py-1 rounded-full hover:bg-primary/20 transition-colors whitespace-nowrap shrink-0"
        >
          {sort.order === "desc" ? <ArrowDown className="h-3.5 w-3.5" /> : <ArrowUp className="h-3.5 w-3.5" />}
          {sort.order === "desc" ? t("common.recentFirst") || "RECENT FIRST" : t("common.oldFirst") || "OLD FIRST"}
        </button>
      </div>
    </div>
  );
}
