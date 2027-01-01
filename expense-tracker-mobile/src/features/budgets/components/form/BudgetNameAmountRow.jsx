import { Input } from "@/shared/components/app-shadcn";
import {
  ExpenseFormRow,
  ExpenseFieldLayout,
  ExpenseThemedAmountField,
} from "@/features/expenses/components";
import { cn } from "@/lib/utils";
import { EXPENSE_FORM_LAYOUT } from "@/shared/constants/expenseFormLayout";

function budgetNameInputClassName(error) {
  return cn(
    "h-12 rounded-lg border-2 bg-card px-3 py-2 text-sm font-medium shadow-sm transition-[border-color,box-shadow]",
    "placeholder:text-muted-foreground focus-visible:outline-none",
    error
      ? "border-destructive focus-visible:border-destructive focus-visible:ring-2 focus-visible:ring-destructive/30"
      : "border-primary/55 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25",
  );
}

export function BudgetNameAmountRow({ t, formData, errors, handleChange }) {
  return (
    <ExpenseFormRow first className="md:grid md:grid-cols-2 md:gap-2 xl:flex xl:gap-3">
      <ExpenseFieldLayout
        label={t("budget.name")}
        htmlFor="budgetName"
        required
        error={errors.name ? t(errors.name) : undefined}
      >
        <Input
          id="budgetName"
          value={formData.name || ""}
          onChange={(e) => handleChange("name", e.target.value)}
          placeholder={t("budget.name")}
          className={budgetNameInputClassName(Boolean(errors.name))}
          style={{ maxWidth: "100%" }}
        />
      </ExpenseFieldLayout>

      <ExpenseFieldLayout
        label={t("budget.amount")}
        htmlFor="budgetAmount"
        required
        error={errors.amount ? t(errors.amount) : undefined}
      >
        <ExpenseThemedAmountField
          id="budgetAmount"
          name="amount"
          value={formData.amount}
          onChange={(e) => handleChange("amount", e.target.value)}
          placeholder="0.00"
          error={Boolean(errors.amount)}
          height={EXPENSE_FORM_LAYOUT.controlHeightRem}
          maxWidth="100%"
        />
      </ExpenseFieldLayout>
    </ExpenseFormRow>
  );
}
