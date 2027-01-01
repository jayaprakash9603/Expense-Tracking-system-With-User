import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TooltipTotalsHeader } from "./TooltipTotalsHeader";
import { BreakdownBlock } from "./BreakdownBlock";
import { TooltipNetFooter } from "./TooltipNetFooter";

export function DailyBreakdownTooltipCard({
  dateLabel,
  spending,
  income,
  lossTitle,
  gainTitle,
  lossRows,
  gainRows,
  net,
  formatMoney,
  t,
  breakdownMode,
}) {
  const netPositive = net >= 0;
  const hasLoss = lossRows.length > 0;
  const hasGain = gainRows.length > 0;

  return (
    <Card
      className={cn(
        "w-[14rem] max-w-[90vw] overflow-hidden border-2 border-amber-500/45 bg-card text-card-foreground shadow-lg",
        "dark:border-amber-400/40",
      )}
    >
      <TooltipTotalsHeader dateLabel={dateLabel} spending={spending} income={income} formatMoney={formatMoney} t={t} />
      <CardContent className="space-y-1.5 bg-muted/25 p-2 dark:bg-muted/15">
        {hasLoss ? (
          <BreakdownBlock
            title={lossTitle}
            count={lossRows.length}
            rows={lossRows}
            tone="loss"
            breakdownMode={breakdownMode}
            formatMoney={formatMoney}
            t={t}
          />
        ) : null}
        {hasGain ? (
          <BreakdownBlock
            title={gainTitle}
            count={gainRows.length}
            rows={gainRows}
            tone="gain"
            breakdownMode={breakdownMode}
            formatMoney={formatMoney}
            t={t}
          />
        ) : null}
        {!hasLoss && !hasGain ? (
          <p className="text-center text-[0.5625rem] text-muted-foreground">{t("reports.dailyTooltip.noBreakdown")}</p>
        ) : null}
      </CardContent>
      <TooltipNetFooter net={net} formatMoney={formatMoney} netPositive={netPositive} t={t} />
    </Card>
  );
}
