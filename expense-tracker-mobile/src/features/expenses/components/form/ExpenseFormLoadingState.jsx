import React from "react";
import { ExpenseFormShell } from "@/shared/components/entity-form/ExpenseFormShell";
import { EntityFormSkeleton } from "@/shared/components/entity-form/EntityFormSkeleton";

const EXPENSE_FORM_SKELETON_LAYOUT = [
  { type: "fields", count: 3 },
  { type: "fields", count: 3 },
  { type: "textarea" },
];

export function ExpenseFormLoadingState({ title, loadingLabel, onClose }) {
  return (
    <ExpenseFormShell title={title} onClose={onClose}>
      <EntityFormSkeleton
        layout={EXPENSE_FORM_SKELETON_LAYOUT}
        showTable
        loadingLabel={loadingLabel}
      />
    </ExpenseFormShell>
  );
}

export default ExpenseFormLoadingState;
