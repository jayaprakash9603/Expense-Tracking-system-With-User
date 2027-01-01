import {
  ExpenseFormRow,
  ExpenseFieldLayout,
  ExpenseThemedCommentField,
} from "@/features/expenses/components";
import { EXPENSE_FORM_WIDE_CONTENT_CLASS } from "@/shared/constants/expenseFormLayout";
import { BudgetNameAmountRow } from "./BudgetNameAmountRow";
import { BudgetDateRow } from "./BudgetDateRow";

function BudgetDescriptionRow({ t, formData, errors, handleChange }) {
  return (
    <ExpenseFormRow>
      <ExpenseFieldLayout
        label={t("budget.description")}
        htmlFor="budgetDescription"
        layout="horizontal"
        required
        error={errors.description ? t(errors.description) : undefined}
        contentClassName={EXPENSE_FORM_WIDE_CONTENT_CLASS}
      >
        <ExpenseThemedCommentField
          id="budgetDescription"
          name="description"
          value={formData.description || ""}
          onChange={(e) => handleChange("description", e.target.value)}
          placeholder={t("budget.description")}
          error={Boolean(errors.description)}
        />
      </ExpenseFieldLayout>
    </ExpenseFormRow>
  );
}

export function BudgetFormFields({ t, formData, errors, handleChange, onDateChange }) {
  return (
    <>
      <BudgetNameAmountRow t={t} formData={formData} errors={errors} handleChange={handleChange} />
      <BudgetDateRow t={t} formData={formData} errors={errors} onDateChange={onDateChange} />
      <BudgetDescriptionRow t={t} formData={formData} errors={errors} handleChange={handleChange} />
    </>
  );
}
