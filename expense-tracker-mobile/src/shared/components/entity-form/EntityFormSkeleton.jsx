import React from "react";
import { Skeleton } from "@/shared/components/app-shadcn";
import { cn } from "@/lib/utils";
import { ExpenseFormRow } from "./ExpenseFormRow";
import { EXPENSE_FORM_FIELD_CONTENT_CLASS, EXPENSE_FORM_LAYOUT } from "@/shared/constants/expenseFormLayout";

const FIELD_ROW_CLASS = "md:grid md:grid-cols-2 md:gap-2 xl:flex xl:gap-3";
const FIELD_HEIGHT_CLASS = {
  input: "h-12",
  select: "h-10",
};
const TABLE_HEADER_CELLS = [
  { width: "w-3", hidden: false },
  { width: "w-14", hidden: false },
  { width: "w-20", hidden: true },
  { width: "w-16", hidden: false },
  { width: "w-16", hidden: true },
  { width: "w-16", hidden: false },
  { width: "w-12", hidden: false },
];

function SkeletonFieldLayout({ children, contentClassName }) {
  return (
    <div className="flex w-full flex-1 flex-col">
      <div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-0">
        <div
          className="flex h-5 w-full items-center lg:shrink-0"
          style={{ width: EXPENSE_FORM_LAYOUT.labelWidth, minWidth: EXPENSE_FORM_LAYOUT.labelWidth }}
        >
          <Skeleton className="h-3 w-20 rounded" />
        </div>
        <div className={cn(EXPENSE_FORM_FIELD_CONTENT_CLASS, contentClassName)}>{children}</div>
      </div>
    </div>
  );
}

export function EntityFormFieldsRowSkeleton({ variants = ["input", "input", "input"], first = false }) {
  return (
    <ExpenseFormRow first={first} className={FIELD_ROW_CLASS}>
      {variants.map((variant, index) => (
        <SkeletonFieldLayout key={index}>
          <Skeleton className={cn("w-full rounded-lg", FIELD_HEIGHT_CLASS[variant] ?? FIELD_HEIGHT_CLASS.input)} />
        </SkeletonFieldLayout>
      ))}
    </ExpenseFormRow>
  );
}

export function EntityFormTextareaSkeleton({ first = false }) {
  return (
    <ExpenseFormRow first={first}>
      <SkeletonFieldLayout>
        <Skeleton className="h-[3.6rem] w-full rounded-lg" />
      </SkeletonFieldLayout>
    </ExpenseFormRow>
  );
}

export function EntityFormLinkRowSkeleton() {
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-2">
      <Skeleton className="h-9 w-full rounded-md sm:w-[7.5rem]" />
      <Skeleton className="hidden h-9 w-9 rounded-md sm:block" />
    </div>
  );
}

export function EntityFormTableSkeleton() {
  return (
    <div className="mt-2 w-full min-w-0 max-w-full overflow-hidden rounded-lg border border-border/60 bg-card/50" aria-hidden="true">
      <div className="flex h-9 items-center gap-4 border-b border-border/60 bg-muted/40 px-3">
        {TABLE_HEADER_CELLS.map((cell, index) => (
          <Skeleton
            key={index}
            className={cn("h-3 shrink-0 rounded", cell.width, cell.hidden && "hidden md:block", index === 0 && "h-4 w-4")}
          />
        ))}
      </div>
      <div className="flex h-[14rem] flex-col items-center justify-center gap-2 p-4">
        <Skeleton className="h-6 w-6 rounded-md" />
        <Skeleton className="h-4 w-36 rounded" />
      </div>
    </div>
  );
}

export function EntityFormPaginationSkeleton() {
  return (
    <div className="mt-4 flex w-full items-center justify-between gap-2">
      <Skeleton className="h-4 w-28 rounded" />
      <div className="flex items-center gap-1">
        <Skeleton className="h-8 w-8 rounded-md" />
        <Skeleton className="h-8 w-8 rounded-md" />
        <Skeleton className="h-8 w-8 rounded-md" />
        <Skeleton className="h-8 w-8 rounded-md" />
      </div>
      <Skeleton className="hidden h-8 w-20 rounded-md sm:block" />
    </div>
  );
}

export function EntityFormSubmitSkeleton() {
  return (
    <div className="mt-1 flex w-full justify-end pb-4 pt-2 lg:mt-2 lg:pb-0 lg:pt-0">
      <Skeleton className="h-9 w-full rounded sm:w-[10rem]" />
    </div>
  );
}

function EntityFormLayoutBlock({ block, first }) {
  if (block.type === "textarea") {
    return <EntityFormTextareaSkeleton first={first} />;
  }
  return <EntityFormFieldsRowSkeleton variants={block.variants} first={first} />;
}

export function EntityFormSkeleton({
  layout = [],
  showTable = false,
  loadingLabel,
  className,
}) {
  return (
    <div
      className={cn("mt-1 flex flex-col gap-1 lg:gap-2", className)}
      aria-busy="true"
      aria-live="polite"
    >
      {loadingLabel ? <span className="sr-only">{loadingLabel}</span> : null}
      {layout.map((block, index) => (
        <EntityFormLayoutBlock key={index} block={block} first={index === 0} />
      ))}
      <EntityFormLinkRowSkeleton />
      {showTable ? (
        <>
          <EntityFormTableSkeleton />
          <EntityFormPaginationSkeleton />
        </>
      ) : null}
      <EntityFormSubmitSkeleton />
    </div>
  );
}

export default EntityFormSkeleton;
