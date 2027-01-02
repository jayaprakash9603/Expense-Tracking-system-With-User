import { useCallback, useMemo, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { toast } from "@/shared/components/overlay/AppToast";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import {
  ExpenseFormShell,
  ExpenseSubmitArea,
  PreviousExpenseIndicator,
} from "@/shared/components/entity-form";
import {
  computeBillExpensesTotal,
  filterValidBillExpenses,
} from "@/domain/bills/billExpenseLineUtils";
import { BILL_FORM_LABELS, BILL_FORM_MODE_CONFIG, BILL_FORM_PLACEHOLDERS } from "../config/billConfig";
import { useBillForm } from "../hooks/form/useBillForm";
import { useBillExpenseItems } from "../hooks/form/useBillExpenseItems";
import { BillFormFields } from "../components/form/BillFormFields";
import { BillFormLoadingState } from "../components/form/BillFormLoadingState";
import { BillFormPanelToggles } from "../components/form/BillFormPanelToggles";
import { BillBudgetPanel } from "../components/form/BillBudgetPanel";
import { BillExpenseSection } from "../components/form/BillExpenseSection";

export function BillFormPage({ mode: modeProp }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const mode = modeProp || (id ? "edit" : "create");
  const dateFromQuery =
    mode === "create" ? new URLSearchParams(location.search).get("date") || "" : "";

  const handleFormError = useCallback(() => {
    toast.error(t("common.error"));
  }, [t]);

  const formHook = useBillForm({
    mode,
    entityId: id ?? null,
    friendId: "",
    dateFromQuery,
    onError: handleFormError,
  });

  const {
    formData,
    errors,
    handleChange,
    setFieldValues,
    handleDateChange,
    isLoading,
    isSubmitting,
    handleSubmit,
    budgets,
    budgetsLoading,
    previousExpense,
    loadingPreviousExpense,
    autoFilledFields,
    markUserModified,
    autoFillNoticeToken,
    isCreateMode,
  } = formHook;

  const [showBudgetPanel, setShowBudgetPanel] = useState(false);

  const committedExpenses = formData.expenses || [];

  const handleExpenseCommit = useCallback(
    (valid) => {
      const total = computeBillExpensesTotal(valid);
      setFieldValues({
        expenses: valid,
        amount: String(total),
      });
    },
    [setFieldValues],
  );

  const {
    tempExpenses,
    showExpenseTable,
    lastRowRef,
    handleTempChange,
    addRow,
    removeRow,
    handleSave,
    closeTable,
    toggleTable,
  } = useBillExpenseItems({
    t,
    committedExpenses,
    onCommit: handleExpenseCommit,
    onBeforeOpenExpense: () => setShowBudgetPanel(false),
  });

  const handleBudgetSelectionChange = useCallback(
    (nextIds) => {
      setFieldValues({ budgetIds: nextIds });
    },
    [setFieldValues],
  );

  const openBudgetPanel = useCallback(() => {
    closeTable();
    setShowBudgetPanel(true);
  }, [closeTable]);

  const closeBudgetPanel = useCallback(() => {
    setShowBudgetPanel(false);
  }, []);

  const toggleBudgetPanel = useCallback(() => {
    if (showBudgetPanel) {
      closeBudgetPanel();
    } else {
      openBudgetPanel();
    }
  }, [showBudgetPanel, closeBudgetPanel, openBudgetPanel]);

  const toggleExpensePanel = useCallback(() => {
    if (!showExpenseTable) {
      setShowBudgetPanel(false);
    }
    toggleTable();
  }, [showExpenseTable, toggleTable]);

  const validCommittedLines = useMemo(
    () => filterValidBillExpenses(committedExpenses),
    [committedExpenses],
  );

  const modeConfig = BILL_FORM_MODE_CONFIG[mode] || BILL_FORM_MODE_CONFIG.create;
  const pageTitle = t(modeConfig.titleKey);
  const submitLabel = t(modeConfig.submitLabelKey);
  const successMessage = t(modeConfig.successMessageKey);

  const budgetButtonLabel = showBudgetPanel
    ? t("billForm.actions.hideBudget")
    : t("billForm.actions.linkBudget");
  const expenseButtonLabel = showExpenseTable
    ? t("billForm.actions.hideExpenseLines")
    : t("billForm.actions.addExpenseLines");

  const handleFormSubmit = useCallback(async () => {
    const result = await handleSubmit();
    if (!result?.success) return;
    toast.success(successMessage);
    navigate(-1);
  }, [handleSubmit, successMessage, navigate]);

  const handleClose = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  const canShowPreviousExpense = Boolean(
    isCreateMode &&
      String(formData.name || "").trim().length >= 2 &&
      formData.date,
  );

  const expenseItemsActions = {
    onChange: handleTempChange,
    onAddRow: addRow,
    onRemoveRow: removeRow,
    onSave: handleSave,
    onClose: closeTable,
    lastRowRef,
  };

  if (isLoading && mode === "edit") {
    return (
      <BillFormLoadingState
        title={pageTitle}
        loadingLabel={t("common.loading")}
        onClose={handleClose}
      />
    );
  }

  return (
    <ExpenseFormShell
      title={pageTitle}
      onClose={handleClose}
      rightContent={
        canShowPreviousExpense ? (
          <PreviousExpenseIndicator
            expense={previousExpense}
            isLoading={loadingPreviousExpense}
            position="right"
            variant="gradient"
            showTooltip
            dateFormat="DD MMM YYYY"
            label={t("expenseForm.actions.previouslyAdded")}
            labelPosition="top"
            icon="calendar"
            className="max-w-[min(100%,14rem)] shrink-0"
          />
        ) : null
      }
      className="bill-form-container"
    >
      <BillFormFields
        t={t}
        formData={formData}
        errors={errors}
        handleChange={handleChange}
        labels={BILL_FORM_LABELS}
        placeholders={BILL_FORM_PLACEHOLDERS}
        handleDateChange={handleDateChange}
        autoFilledFields={autoFilledFields}
        markUserModified={markUserModified}
        autoFillNoticeToken={autoFillNoticeToken}
        isCreateMode={isCreateMode}
        noExpenseNamesLabel={t("expenseForm.actions.noExpenseNames")}
        noOptionsLabel={t("expenseForm.actions.noOptions")}
      />

      <BillFormPanelToggles
        showBudgetPanel={showBudgetPanel}
        showExpenseTable={showExpenseTable}
        budgetButtonLabel={budgetButtonLabel}
        expenseButtonLabel={expenseButtonLabel}
        onToggleBudget={toggleBudgetPanel}
        onToggleExpense={toggleExpensePanel}
      />

      {showBudgetPanel && (
        <BillBudgetPanel
          t={t}
          budgets={budgets}
          selectedBudgetIds={formData.budgetIds || []}
          onSelectionChange={handleBudgetSelectionChange}
          loading={budgetsLoading}
          onClose={closeBudgetPanel}
        />
      )}

      <BillExpenseSection
        t={t}
        showExpenseTable={showExpenseTable}
        showBudgetPanel={showBudgetPanel}
        tempExpenses={tempExpenses}
        validCommittedLines={validCommittedLines}
        errorMessage={errors.amount ? t(errors.amount) : undefined}
        expenseItemsActions={expenseItemsActions}
      />

      <ExpenseSubmitArea
        isSubmitting={isSubmitting}
        disabled={isSubmitting}
        onSubmit={handleFormSubmit}
        label={submitLabel}
      />
    </ExpenseFormShell>
  );
}

export default BillFormPage;
