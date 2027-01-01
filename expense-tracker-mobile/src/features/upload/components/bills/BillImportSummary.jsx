import { Receipt } from "lucide-react";

import { EXPENSE_TYPE_VALUES } from "@/features/upload/config/uploadModes";
import { cn } from "@/lib/utils";
import { AppBadge } from "@/shared/components/display/AppBadge";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useMoneyFormatter } from "@/shared/hooks/settings/useMoneyFormatter";
import { formatDate } from "@/shared/utils/format/dateUtils";

export function paymentToneClass(paymentMethod) {
  const method = String(paymentMethod ?? "").toLowerCase();
  if (method.includes("cash")) return "bg-teal-500";
  if (method.includes("debit")) return "bg-blue-500";
  if (method.includes("credit")) return "bg-orange-500";
  return "bg-slate-500";
}

/** Collapsed accordion header: payment icon, name, date, and total amount (mirrors the web card). */
export function BillImportSummary({ bill }) {
  const { t } = useLanguage();
  const { format } = useMoneyFormatter();
  const type = String(bill.type ?? "").toLowerCase();
  const isGain = type === "gain";
  const typeLabel = EXPENSE_TYPE_VALUES.includes(type) ? t(`upload.types.${type}`) : bill.type;

  return (
    <span className="flex min-w-0 flex-1 items-center gap-3 text-left">
      <span
        aria-hidden="true"
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white",
          paymentToneClass(bill.paymentMethod),
        )}
      >
        <Receipt className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-foreground">
          {bill.name || t("upload.bills.unnamed")}
        </span>
        <span className="block truncate text-xs font-normal text-muted-foreground">
          {bill.date ? formatDate(bill.date) : "-"}
          {bill.paymentMethod ? ` · ${bill.paymentMethod}` : ""}
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">
        <span className={cn("text-sm font-semibold tabular-nums", isGain ? "text-teal-600 dark:text-teal-400" : "text-red-500")}>
          {format(Number(bill.amount) || 0)}
        </span>
        {typeLabel ? (
          <AppBadge variant="secondary" className="px-1.5 py-0 text-[10px] font-medium">
            {typeLabel}
          </AppBadge>
        ) : null}
      </span>
    </span>
  );
}
