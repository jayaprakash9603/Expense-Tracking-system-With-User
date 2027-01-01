import React from "react";
import { ExpenseFormShell } from "@/shared/components/entity-form/ExpenseFormShell";
import { EntityFormSkeleton } from "@/shared/components/entity-form/EntityFormSkeleton";

const EXPENSE_FORM_SKELETON_LAYOUT = [
  { type: "fields", variants: ["input", "input", "input"] },
  { type: "fields", variants: ["select", "input", "select"] },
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
