import React from "react";
import { AppDialog } from "./AppDialog";
import { Button } from "@/shared/components/app-shadcn";
import { cn } from "@/lib/utils";

const TONE_CLASS = {
  default: "text-foreground",
  success: "text-emerald-500",
  danger: "text-red-500",
};

/**
 * Reusable confirmation modal that shows a key/value summary before an action.
 * Mirrors the web "Deletion Confirmation" modal: title with a close button,
 * a bordered summary table, then a destructive cancel and a primary confirm.
 *
 * rows: [{ id, label, value, tone?: "default" | "success" | "danger" }]
 */
export function SummaryConfirmDialog({
  open,
  onOpenChange,
  title,
  rows = [],
  onConfirm,
  onCancel,
  confirmLabel,
  cancelLabel,
  confirmVariant = "primary",
  loading = false,
}) {
  const handleCancel = () => {
    onCancel?.();
    onOpenChange?.(false);
  };

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      size="md"
      footer={
        <div className="grid w-full grid-cols-2 gap-2">
          <Button type="button" variant="destructive" onClick={handleCancel}>
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={confirmVariant === "destructive" ? "destructive" : "default"}
            onClick={onConfirm}
            disabled={loading}
          >
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <dl className="divide-y divide-border rounded-md border border-border">
        {rows.map((row) => (
          <div key={row.id} className="flex items-center justify-between gap-4 px-3 py-2.5 text-sm">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd
              className={cn(
                "min-w-0 truncate text-right font-semibold",
                TONE_CLASS[row.tone] || TONE_CLASS.default,
              )}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </AppDialog>
  );
}

export default SummaryConfirmDialog;
