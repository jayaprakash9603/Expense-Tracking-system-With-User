import { Search, ArrowUpDown } from "lucide-react";
import { AppInput } from "@/shared/components/form/AppInput";
import { AppButton } from "@/shared/components/form/AppButton";
import { AppIcon } from "@/shared/components/display/AppIcon";
import { AppSelect } from "@/shared/components/form/AppSelect";
import { DatePickerField } from "@/shared/components/form/DatePickerField";

const SORT_OPTIONS = [
  { value: "name", label: "Name" },
  { value: "amount", label: "Amount" },
  { value: "spent", label: "Spent" },
  { value: "startDate", label: "Date" },
];

export function BudgetDetailsToolbar({ search, onSearchChange, filterDate, onFilterDateChange, sort, setSort, toggleSort }) {
  return (
    <div className="mb-4 bg-card border border-border rounded-xl p-3 shadow-sm flex flex-col md:flex-row gap-3">
      <div className="relative flex-1">
        <AppIcon icon={Search} color="muted" size="sm" className="absolute left-3 top-1/2 -translate-y-1/2" />
        <AppInput
          placeholder="Search by name or description..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9 h-10 w-full"
        />
      </div>
      <div className="flex flex-1 gap-2">
        <div className="flex-1">
          <DatePickerField
            value={filterDate}
            onChange={onFilterDateChange}
            placeholder="Filter by Date"
            className="space-y-0"
          />
        </div>
        <div className="w-[140px]">
          <AppSelect
            value={sort.field}
            onChange={(val) => setSort((prev) => ({ ...prev, field: val }))}
            options={SORT_OPTIONS}
            placeholder="Sort By"
            triggerClassName="h-10 bg-muted/50"
          />
        </div>
        <AppButton
          variant="outline"
          size="icon"
          onClick={() => toggleSort(sort.field)}
          className="h-10 w-10 shrink-0 bg-[#3ab5a4] text-white hover:bg-[#2d9a8a] hover:text-white border-0"
        >
          <AppIcon icon={ArrowUpDown} color="inherit" size="sm" />
        </AppButton>
      </div>
    </div>
  );
}
