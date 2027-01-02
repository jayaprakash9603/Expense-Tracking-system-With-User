import { useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import {
  ExpenseFormShell,
  ExpenseSubmitArea,
} from "@/features/expenses/components";
import { useBudgetForm } from "../hooks/form/useBudgetForm";
import { BudgetFormPageSkeleton } from "../components/form/BudgetFormPageSkeleton";
import { BudgetFormFields } from "../components/form/BudgetFormFields";
import { ExpenseSelectionTable } from "../components/form/ExpenseSelectionTable";
import { LinkedEntityTablePanel } from "@/shared/components/form/LinkedEntityTablePanel";
import { toast } from "@/shared/components/overlay/AppToast";
import { cn } from "@/lib/utils";

export function BudgetFormPageView({ mode: modeProp } = {}) {
  const { t } = useLanguage();
  const { id, friendId } = useParams();
  const navigate = useNavigate();
  const mode = modeProp || (id ? "edit" : "create");
  const isCreateMode = mode === "create";

  const formHook = useBudgetForm({
    mode,
    entityId: id,
    friendId: friendId || "",
    onSuccess: () => {
      toast.success(t(isCreateMode ? "budget.created" : "budget.updated"));
      navigate(isCreateMode ? "/budgets" : -1);
    },
    onError: () => toast.error(t("common.error")),
  });

  const {
    formData,
    errors,
    isSubmitting,
    isLoading,
    isDirty,
    showTable,
    expenses,
    expenseError,
    expensesLoading,
    selectedExpenseIds,
    setSelectedExpenseIds,
    setShowTable,
    refreshLinkedExpenses,
    handleChange,
    handleSubmit,
  } = formHook;

  const pageTitle = t(isCreateMode ? "budget.addBudget" : "budget.editBudget");
  const submitLabel = t(isCreateMode ? "common.create" : "common.save");

  const handleClose = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  const handleDateFieldChange = useCallback(
    (field, nextDate) => {
      handleChange(field, nextDate);
      if (!showTable || isCreateMode) return;
      if (field === "startDate") {
        refreshLinkedExpenses(nextDate, formData.endDate);
      } else {
        refreshLinkedExpenses(formData.startDate, nextDate);
      }
    },
    [handleChange, showTable, isCreateMode, formData.startDate, formData.endDate, refreshLinkedExpenses],
  );

  if (isLoading) {
    return (
      <ExpenseFormShell title={pageTitle} onClose={handleClose} className="budget-form-container">
        <BudgetFormPageSkeleton />
      </ExpenseFormShell>
    );
  }

  return (
    <ExpenseFormShell title={pageTitle} onClose={handleClose} className="budget-form-container">
      <div className={cn("mt-1 flex flex-col gap-1 lg:gap-2", showTable && "pb-2")}>
        <BudgetFormFields
          t={t}
          formData={formData}
          errors={errors}
          handleChange={handleChange}
          onDateChange={handleDateFieldChange}
        />

        <LinkedEntityTablePanel
          linkLabel={t("budget.linkExpenses")}
          open={showTable}
          onOpenChange={setShowTable}
          error={expenseError || undefined}
          closeAriaLabel={t("common.close")}
          summaryWhenClosed={
            showTable
              ? undefined
              : selectedExpenseIds.length === 0
                ? t("budget.noExpensesSelected")
                : t("budget.expensesSelectedCount", { count: selectedExpenseIds.length })
          }
        >
          <ExpenseSelectionTable
            expenses={expenses}
            selectedExpenseIds={selectedExpenseIds}
            onSelectionChange={setSelectedExpenseIds}
            emptyText={t("budget.noExpensesForDate")}
            loading={expensesLoading}
          />
        </LinkedEntityTablePanel>
      </div>

      <ExpenseSubmitArea
        isSubmitting={isSubmitting}
        disabled={isSubmitting || !isDirty}
        onSubmit={handleSubmit}
        label={submitLabel}
      />
    </ExpenseFormShell>
  );
}

export default BudgetFormPageView;
