import {
  ExpenseFormRow,
  ExpenseFieldLayout,
  ExpenseThemedDatePicker,
} from "@/features/expenses/components";
import { EXPENSE_FORM_LAYOUT } from "@/shared/constants/expenseFormLayout";

export function BudgetDateRow({ t, formData, errors, onDateChange }) {
  return (
    <ExpenseFormRow className="md:grid md:grid-cols-2 md:gap-2 xl:flex xl:gap-3">
      <ExpenseFieldLayout
        label={t("budget.startDate")}
        htmlFor="budgetStartDate"
        required
        error={errors.startDate ? t(errors.startDate) : undefined}
      >
        <ExpenseThemedDatePicker
          value={formData.startDate}
          onChange={(nextDate) => onDateChange("startDate", nextDate)}
          dateFormat="DD/MM/YYYY"
          error={Boolean(errors.startDate)}
          disableFuture={false}
          placeholder={t("budget.startDate")}
          height={EXPENSE_FORM_LAYOUT.controlHeightRem}
          width="100%"
        />
      </ExpenseFieldLayout>

      <ExpenseFieldLayout
        label={t("budget.endDate")}
        htmlFor="budgetEndDate"
        required
        error={errors.endDate ? t(errors.endDate) : undefined}
      >
        <ExpenseThemedDatePicker
          value={formData.endDate}
          onChange={(nextDate) => onDateChange("endDate", nextDate)}
          dateFormat="DD/MM/YYYY"
          error={Boolean(errors.endDate)}
          disableFuture={false}
          placeholder={t("budget.endDate")}
          height={EXPENSE_FORM_LAYOUT.controlHeightRem}
          width="100%"
        />
      </ExpenseFieldLayout>
    </ExpenseFormRow>
  );
}
