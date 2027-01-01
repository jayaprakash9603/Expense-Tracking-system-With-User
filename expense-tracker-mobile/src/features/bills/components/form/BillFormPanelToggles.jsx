import { Link2, ListPlus } from "lucide-react";
import { Button } from "@/shared/components/app-shadcn";

export function BillFormPanelToggles({
  showBudgetPanel,
  showExpenseTable,
  budgetButtonLabel,
  expenseButtonLabel,
  onToggleBudget,
  onToggleExpense,
}) {
  return (
    <div className="mt-4 flex flex-row gap-2 sm:justify-between">
      <Button
        type="button"
        variant={showBudgetPanel ? "secondary" : "outline"}
        className="h-11 sm:h-9 flex-1 sm:flex-none justify-center gap-2 sm:px-4"
        onClick={onToggleBudget}
      >
        <Link2 className="h-4 w-4 shrink-0" aria-hidden />
        <span className="truncate">{budgetButtonLabel}</span>
      </Button>
      <Button
        type="button"
        variant={showExpenseTable ? "secondary" : "outline"}
        className="h-11 sm:h-9 flex-1 sm:flex-none justify-center gap-2 sm:px-4"
        onClick={onToggleExpense}
      >
        <ListPlus className="h-4 w-4 shrink-0" aria-hidden />
        <span className="truncate">{expenseButtonLabel}</span>
      </Button>
    </div>
  );
}
