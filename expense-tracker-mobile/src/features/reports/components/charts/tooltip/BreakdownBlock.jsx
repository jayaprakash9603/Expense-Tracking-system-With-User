import { CheckSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getCategoryIconComponent, getPaymentMethodIconComponent } from "@/shared/icons";
import { cn } from "@/lib/utils";

const MAX_ROWS = 6;

function BreakdownRowIcon({ breakdownMode, name, tone }) {
  const Icon =
    breakdownMode === "category" ? getCategoryIconComponent(name) : getPaymentMethodIconComponent(name);
  const accent = tone === "loss" ? "text-red-600 dark:text-red-400" : "text-teal-600 dark:text-teal-400";
  return <Icon className={cn("h-3 w-3 shrink-0", accent)} strokeWidth={2.25} aria-hidden />;
}

const LOSS_RING =
  "border-red-500/45 bg-red-50/90 shadow-[inset_0_1px_0_0_rgba(248,113,113,0.12)] dark:border-red-500/50 dark:bg-red-950/45 dark:shadow-[inset_0_1px_0_0_rgba(248,113,113,0.12)]";
const GAIN_RING =
  "border-teal-500/45 bg-teal-50/90 shadow-[inset_0_1px_0_0_rgba(45,212,191,0.12)] dark:border-teal-500/50 dark:bg-teal-950/45 dark:shadow-[inset_0_1px_0_0_rgba(45,212,191,0.12)]";

export function BreakdownBlock({ title, count, rows, tone, breakdownMode, formatMoney, t }) {
  const visible = rows.slice(0, MAX_ROWS);
  const extra = Math.max(0, rows.length - MAX_ROWS);
  const isLoss = tone === "loss";
  const ring = isLoss ? LOSS_RING : GAIN_RING;
  const accent = isLoss ? "text-red-600 dark:text-red-400" : "text-teal-600 dark:text-teal-400";
  const amountClass = isLoss ? "text-red-600 dark:text-red-400" : "text-teal-600 dark:text-teal-300";

  return (
    <div className={cn("rounded-md border px-2 py-1.5", ring)}>
      <div className="mb-1.5 flex items-center justify-between gap-1.5">
        <div className="flex min-w-0 items-center gap-1">
          <CheckSquare className={cn("h-3 w-3 shrink-0", accent)} strokeWidth={2.5} />
          <span className={cn("truncate text-[0.5625rem] font-semibold uppercase tracking-wide", accent)}>
            {title}
          </span>
        </div>
        <Badge
          variant="secondary"
          className="h-4 min-w-[1rem] justify-center rounded-full border-0 bg-background/80 px-1 text-[0.5rem] font-bold text-foreground shadow-sm dark:bg-zinc-800/90"
        >
          {count}
        </Badge>
      </div>
      <div className="space-y-1">
        {visible.map((row) => (
          <div key={row.name} className="flex items-center justify-between gap-1.5 text-[0.625rem]">
            <div className="flex min-w-0 flex-1 items-center gap-1.5 text-foreground">
              <BreakdownRowIcon breakdownMode={breakdownMode} name={row.name} tone={tone} />
              <span className="truncate font-medium">{row.name}</span>
            </div>
            <span className={cn("shrink-0 font-semibold tabular-nums", amountClass)}>{formatMoney(row.amount)}</span>
          </div>
        ))}
        {extra > 0 ? (
          <div className="text-center text-[0.5625rem] text-muted-foreground">
            +{extra} {t("dashboard.more")}
          </div>
        ) : null}
      </div>
    </div>
  );
}
