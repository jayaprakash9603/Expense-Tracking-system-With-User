import { ChevronUp } from "lucide-react";
import { CardFooter } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function TooltipNetFooter({ net, formatMoney, netPositive, t }) {
  return (
    <CardFooter className="flex flex-col border-t border-amber-500/25 bg-muted/20 px-2 py-2 dark:border-amber-400/20 dark:bg-muted/30">
      <div className="flex items-center justify-center gap-1 text-[0.6875rem]">
        <span className="font-semibold text-muted-foreground">{t("reports.dailyTooltip.netLabel")}</span>
        <span className={cn("font-bold tabular-nums", netPositive ? "text-teal-600 dark:text-teal-400" : "text-red-600 dark:text-red-400")}>
          {netPositive ? "+" : ""}
          {formatMoney(net)}
        </span>
        <ChevronUp
          className={cn(
            "h-3.5 w-3.5",
            netPositive ? "text-teal-600 dark:text-teal-400" : "rotate-180 text-red-600 dark:text-red-400",
          )}
          aria-hidden
        />
      </div>
    </CardFooter>
  );
}
