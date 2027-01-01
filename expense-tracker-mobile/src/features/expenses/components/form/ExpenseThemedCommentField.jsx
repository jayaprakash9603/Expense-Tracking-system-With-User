import React from "react";
import { Textarea } from "@/shared/components/app-shadcn";
import { cn } from "@/lib/utils";
import { EXPENSE_FORM_LAYOUT, pxToRem } from "@/shared/constants/expenseFormLayout";

export function ExpenseThemedCommentField({
  id = "comments",
  name,
  value,
  onChange,
  placeholder,
  error = false,
  minRows = 2,
  maxRows = 3,
  maxWidth = "760px",
  className,
  ...rest
}) {
  return (
    <Textarea
      id={id}
      name={name || id}
      value={value ?? ""}
      onChange={onChange}
      placeholder={placeholder}
      rows={minRows}
      className={cn(
        "w-full resize-none rounded-lg border bg-card px-3 py-2 text-sm font-medium text-foreground shadow-sm transition-[border-color,box-shadow]",
        "placeholder:text-muted-foreground focus-visible:outline-none",
        error
          ? "border-destructive focus-visible:border-destructive focus-visible:ring-2 focus-visible:ring-destructive/30"
          : "border-input focus-visible:ring-2 focus-visible:ring-primary/25",
        className,
      )}
      style={{
        maxWidth,
        minHeight: pxToRem(Math.max(minRows, 2) * 22),
        maxHeight: pxToRem(maxRows * 30),
      }}
      {...rest}
    />
  );
}

export default ExpenseThemedCommentField;
