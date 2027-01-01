import React, { useMemo, useState } from "react";
import { Inbox, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppCard } from "@/shared/components/display/AppCard";
import { SectionHeader } from "@/shared/components/display/SectionHeader";
import { StatusChip } from "@/shared/components/display/StatusChip";
import { AppDataTable } from "@/shared/components/data/AppDataTable";
import { EmptyState } from "@/shared/components/feedback/EmptyState";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useMoneyFormatter } from "@/shared/hooks/settings/useMoneyFormatter";
import { formatDate } from "@/shared/utils/format/dateUtils";

const usageTone = (percent) =>
  percent >= 100 ? "text-red-500" : percent >= 80 ? "text-amber-500" : "text-emerald-500";

function sortRows(rows, key, dir) {
  const mul = dir === "desc" ? -1 : 1;
  return [...rows].sort((a, b) => {
    const av = a[key];
    const bv = b[key];
    if (typeof av === "number" && typeof bv === "number") return (av - bv) * mul;
    return String(av ?? "").localeCompare(String(bv ?? "")) * mul;
  });
}

export function LinkedBudgetsCard({ budgets }) {
  const { t } = useLanguage();
  const { format } = useMoneyFormatter();
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("asc");

  const columns = useMemo(
    () => [
      {
        key: "name",
        label: t("expenses.detail.budgets.budget"),
        render: (v) => <span className="font-semibold">{v}</span>,
      },
      { key: "description", label: t("expenses.detail.budgets.description") },
      { key: "startDate", label: t("expenses.detail.budgets.start"), render: (v) => formatDate(v) || "-" },
      { key: "endDate", label: t("expenses.detail.budgets.end"), render: (v) => formatDate(v) || "-" },
      { key: "amount", label: t("expenses.detail.budgets.total"), render: (v) => format(v) },
      {
        key: "usedAmount",
        label: t("expenses.detail.budgets.used"),
        render: (v, row) => (
          <span className={cn("font-semibold", usageTone(row.percentageUsed))}>{format(v)}</span>
        ),
      },
      {
        key: "percentageUsed",
        label: t("expenses.detail.budgets.percent"),
        render: (v) => <span className={cn("font-bold", usageTone(v))}>{Math.round(v)}%</span>,
      },
    ],
    [t, format],
  );

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? budgets.filter((b) => `${b.name} ${b.description}`.toLowerCase().includes(q))
      : budgets;
    return sortKey ? sortRows(filtered, sortKey, sortDir) : filtered;
  }, [budgets, search, sortKey, sortDir]);

  const handleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  return (
    <AppCard className="flex min-h-0 flex-col gap-4 p-4 md:p-5 lg:flex-1">
      <SectionHeader icon={Wallet} title={t("expenses.detail.budgets.title")} className="mb-0 shrink-0">
        {budgets.length > 0 && <StatusChip status="info" label={String(budgets.length)} />}
      </SectionHeader>

      {budgets.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={t("expenses.detail.budgets.empty")}
          description={t("expenses.detail.budgets.emptyDescription")}
          className="py-8"
        />
      ) : (
        // Long budget lists scroll inside the card so the detail page itself never scrolls on desktop.
        <div className="min-h-0 flex-1 overflow-auto">
          <AppDataTable
            columns={columns}
            data={rows}
            searchTerm={search}
            onSearchChange={setSearch}
            searchPlaceholder={t("expenses.detail.budgets.search")}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={handleSort}
            page={0}
            pageSize={rows.length || 1}
            totalPages={1}
            totalItems={rows.length}
            onPageChange={() => {}}
          />
        </div>
      )}
    </AppCard>
  );
}

export default LinkedBudgetsCard;
