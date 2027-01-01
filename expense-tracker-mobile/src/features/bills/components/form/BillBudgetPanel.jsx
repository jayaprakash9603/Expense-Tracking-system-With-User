import { X } from "lucide-react";
import { BudgetSelectionTable } from "@/shared/components/entity-form/budget/BudgetSelectionTable";
import { Button } from "@/shared/components/app-shadcn";

export function BillBudgetPanel({ t, budgets, selectedBudgetIds, onSelectionChange, loading, onClose }) {
  return (
    <div className="mt-4 w-full min-w-0">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold">{t("billForm.budgetPanel.title")}</h3>
        <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label={t("common.close")}>
          <X className="h-4 w-4" />
        </Button>
      </div>
      <div className="w-full overflow-hidden rounded-lg border border-border/60 bg-card/50">
        <div className="w-full min-w-0 p-1 sm:p-2">
          <BudgetSelectionTable
            budgets={budgets}
            selectedBudgetIds={selectedBudgetIds}
            onSelectionChange={onSelectionChange}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
}
