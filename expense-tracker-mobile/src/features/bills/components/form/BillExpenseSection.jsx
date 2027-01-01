import { BillExpenseItemsTable } from "../table/BillExpenseItemsTable";
import { BillExpenseItemsSummary } from "../table/BillExpenseItemsSummary";

export function BillExpenseSection({
  t,
  showExpenseTable,
  showBudgetPanel,
  tempExpenses,
  validCommittedLines,
  errorMessage,
  expenseItemsActions,
}) {
  const { onChange, onAddRow, onRemoveRow, onSave, onClose, lastRowRef } = expenseItemsActions;

  return (
    <>
      {showExpenseTable && (
        <BillExpenseItemsTable
          tempExpenses={tempExpenses}
          onChange={onChange}
          onAddRow={onAddRow}
          onRemoveRow={onRemoveRow}
          onSave={onSave}
          onClose={onClose}
          lastRowRef={lastRowRef}
          t={t}
        />
      )}

      {!showBudgetPanel && !showExpenseTable && (
        <div className="mt-4">
          <BillExpenseItemsSummary expenses={validCommittedLines} t={t} errorMessage={errorMessage} />
        </div>
      )}
    </>
  );
}
