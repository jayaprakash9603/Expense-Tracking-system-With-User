import { cn } from "@/lib/utils";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useMoneyFormatter } from "@/shared/hooks/settings/useMoneyFormatter";
import { formatDate } from "@/shared/utils/format/dateUtils";

function SummaryRow({ label, value, valueClassName }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("font-medium tabular-nums text-foreground", valueClassName)}>{value}</dd>
    </div>
  );
}

/** Expanded accordion body: bill summary on the left, itemised expenses on the right (stacked on phones). */
export function BillImportDetails({ bill }) {
  const { t } = useLanguage();
  const { format } = useMoneyFormatter();
  const lines = Array.isArray(bill.expenses) ? bill.expenses : [];

  return (
    <div className="grid gap-3 md:grid-cols-2 md:gap-4">
      <section className="flex flex-col gap-1 rounded-md border border-border bg-background/60 p-3">
        <h3 className="text-sm font-semibold text-foreground">{t("upload.bills.summary")}</h3>
        <dl className="flex flex-col divide-y divide-border text-sm">
          <SummaryRow label={t("upload.bills.totalAmount")} value={format(Number(bill.amount) || 0)} />
          <SummaryRow label={t("upload.bills.netAmount")} value={format(Number(bill.netAmount) || 0)} />
          <SummaryRow
            label={t("upload.bills.creditDue")}
            value={format(Number(bill.creditDue) || 0)}
            valueClassName="text-red-500"
          />
          <SummaryRow label={t("upload.bills.date")} value={bill.date ? formatDate(bill.date) : "-"} />
          <SummaryRow label={t("upload.bills.type")} value={bill.type || "-"} />
        </dl>
      </section>
      <section className="flex min-w-0 flex-col gap-2 rounded-md border border-border bg-background/60 p-3">
        <h3 className="text-sm font-semibold text-foreground">{t("upload.bills.details")}</h3>
        {lines.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("upload.bills.noDetails")}</p>
        ) : (
          <ul className="flex max-h-72 flex-col gap-2 overflow-y-auto pr-1">
            {lines.map((line, index) => (
              <li
                key={`${line.itemName ?? "item"}-${index}`}
                className="flex items-start justify-between gap-3 rounded-md border border-border/60 px-3 py-2 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{line.itemName || "-"}</p>
                  <p className="text-xs tabular-nums text-muted-foreground">
                    {t("upload.bills.quantity")}: {line.quantity ?? 0} × {format(Number(line.unitPrice) || 0)}
                  </p>
                </div>
                <span className="shrink-0 font-semibold tabular-nums text-foreground">
                  {format(Number(line.totalPrice) || 0)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
