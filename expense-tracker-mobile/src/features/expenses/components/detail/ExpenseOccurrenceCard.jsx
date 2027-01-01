import React from "react";
import {
  ArrowDown,
  ArrowUp,
  CalendarCheck,
  CalendarDays,
  CalendarRange,
  Flag,
  Repeat,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { AppCard } from "@/shared/components/display/AppCard";
import { SectionHeader } from "@/shared/components/display/SectionHeader";
import { StatusChip } from "@/shared/components/display/StatusChip";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useMoneyFormatter } from "@/shared/hooks/settings/useMoneyFormatter";
import { formatDate } from "@/shared/utils/format/dateUtils";
import { buildOccurrenceTiles } from "@/features/expenses/utils/detail/expenseDetailView";
import { ExpenseDetailStat } from "./ExpenseDetailStat";

const TILE_ICONS = {
  thisMonth: CalendarDays,
  thisYear: CalendarRange,
  average: TrendingUp,
  allTime: Wallet,
  first: Flag,
  last: CalendarCheck,
  min: ArrowDown,
  max: ArrowUp,
};

const TILE_TONES = { min: "text-emerald-500", max: "text-red-500" };

export function ExpenseOccurrenceCard({ occurrence }) {
  const { t } = useLanguage();
  const { format } = useMoneyFormatter();
  if (!occurrence) return null;

  const tiles = buildOccurrenceTiles(occurrence);
  const formatValue = (tile) => {
    if (tile.kind === "money") return format(tile.value);
    if (tile.kind === "date") return formatDate(tile.value) || "-";
    return String(tile.value);
  };

  return (
    <AppCard className="space-y-4 p-4 md:p-5">
      <SectionHeader icon={Repeat} title={t("expenses.detail.occurrence.title")} className="mb-0">
        <StatusChip
          status="info"
          label={`${occurrence.totalOccurrences ?? 0} ${t("expenses.detail.occurrence.times")}`}
        />
      </SectionHeader>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {tiles.map((tile) => (
          <ExpenseDetailStat
            key={tile.key}
            icon={TILE_ICONS[tile.key]}
            label={t(`expenses.detail.occurrence.${tile.key}`)}
            value={formatValue(tile)}
            valueClassName={TILE_TONES[tile.key]}
          />
        ))}
      </div>
    </AppCard>
  );
}

export default ExpenseOccurrenceCard;
