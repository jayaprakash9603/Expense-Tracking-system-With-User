import React from "react";
import { Skeleton } from "@/shared/components/app-shadcn";
import { cn } from "@/lib/utils";
import { ExpenseFormRow } from "./ExpenseFormRow";
import { EXPENSE_FORM_LABEL_LG_WIDTH_CLASS } from "@/shared/constants/expenseFormLayout";

export const ENTITY_FORM_SKELETON_ROW_CLASS = "md:grid md:grid-cols-2 md:gap-3 xl:flex xl:gap-4";

export function EntityFormFieldSkeleton({ className }) {
  return (
    <div className={cn("flex w-full flex-col gap-2 lg:flex-row lg:items-center lg:gap-0", className)}>
      <Skeleton className={cn("h-4 w-24 shrink-0", EXPENSE_FORM_LABEL_LG_WIDTH_CLASS)} />
      <Skeleton className="h-12 w-full flex-1 rounded-lg" />
    </div>
  );
}

export function EntityFormTextareaSkeleton() {
  return (
    <div className="flex w-full flex-col gap-2 lg:flex-row lg:items-start lg:gap-0">
      <Skeleton className={cn("mt-0.5 h-4 w-24 shrink-0", EXPENSE_FORM_LABEL_LG_WIDTH_CLASS)} />
      <Skeleton className="min-h-[4.5rem] w-full max-w-full flex-1 rounded-lg lg:max-w-[47.5rem]" />
    </div>
  );
}

function EntityFormFieldsRowSkeleton({ count, first }) {
  return (
    <ExpenseFormRow first={first} className={ENTITY_FORM_SKELETON_ROW_CLASS}>
      {Array.from({ length: count }, (_, index) => (
        <EntityFormFieldSkeleton key={index} />
      ))}
    </ExpenseFormRow>
  );
}

function EntityFormLayoutBlock({ block, first }) {
  if (block.type === "textarea") {
    return (
      <ExpenseFormRow first={first}>
        <EntityFormTextareaSkeleton />
      </ExpenseFormRow>
    );
  }
  return <EntityFormFieldsRowSkeleton count={block.count} first={first} />;
}

export function EntityFormTableSkeleton({ rows = 3 }) {
  return (
    <div className="rounded-lg border border-border/60 bg-card/50 p-3" aria-hidden="true">
      <div className="mb-3 flex gap-3">
        <Skeleton className="h-8 flex-1 rounded-md" />
        <Skeleton className="h-8 w-24 rounded-md" />
      </div>
      <div className="space-y-2">
        {Array.from({ length: rows }, (_, index) => (
          <Skeleton key={index} className="h-10 w-full rounded-md" />
        ))}
      </div>
    </div>
  );
}

export function EntityFormSkeleton({
  layout = [],
  showTable = false,
  loadingLabel,
  className,
}) {
  return (
    <div
      className={cn("mt-2 flex flex-col gap-3 lg:gap-4", className)}
      aria-busy="true"
      aria-live="polite"
    >
      {loadingLabel ? <span className="sr-only">{loadingLabel}</span> : null}
      {layout.map((block, index) => (
        <EntityFormLayoutBlock key={index} block={block} first={index === 0} />
      ))}
      <div className="mt-1 flex flex-wrap gap-2">
        <Skeleton className="h-10 w-full rounded-md sm:w-36" />
      </div>
      {showTable ? <EntityFormTableSkeleton /> : null}
      <div className="flex justify-end pb-2 pt-4">
        <Skeleton className="h-11 w-full max-w-[12.5rem] rounded-md sm:w-44" />
      </div>
    </div>
  );
}

export default EntityFormSkeleton;
