import { useMemo, useState } from "react";

import {
  BUDGET_PREVIEW_COLUMNS,
  buildBudgetCardFields,
  renderBudgetCell,
} from "@/features/upload/components/preview/budgetPreviewCells";
import { BudgetRowEditDialog } from "@/features/upload/components/preview/BudgetRowEditDialog";
import { PreviewCardList } from "@/features/upload/components/preview/PreviewCardList";
import { PreviewPagination } from "@/features/upload/components/preview/PreviewPagination";
import { PreviewRecordCard } from "@/features/upload/components/preview/PreviewRecordCard";
import { PreviewRowActions } from "@/features/upload/components/preview/PreviewRowActions";
import { PreviewTable } from "@/features/upload/components/preview/PreviewTable";
import { PreviewToolbar } from "@/features/upload/components/preview/PreviewToolbar";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useMoneyFormatter } from "@/shared/hooks/settings/useMoneyFormatter";

export function BudgetPreview({ paging, search, onSearchChange, onUpdateRow, onDeleteRow }) {
  const { t } = useLanguage();
  const { format: formatMoney } = useMoneyFormatter();
  const [editingId, setEditingId] = useState(null);

  const rows = useMemo(
    () => paging.pageItems.map((row) => ({ rowKey: row.rowId, data: row })),
    [paging.pageItems],
  );

  const columns = useMemo(
    () => BUDGET_PREVIEW_COLUMNS.map((column) => ({ ...column, label: t(column.labelKey) })),
    [t],
  );

  const editingRow = paging.pageItems.find((row) => row.rowId === editingId);

  const renderActions = (item) => (
    <PreviewRowActions
      onEdit={() => setEditingId(item.rowKey)}
      onDelete={() => onDeleteRow(item.rowKey)}
    />
  );

  return (
    <div className="flex flex-col gap-3">
      <PreviewToolbar
        value={search}
        onChange={onSearchChange}
        placeholder={t("upload.preview.searchBudgets")}
      />
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("upload.preview.noMatches")}</p>
      ) : (
        <>
          <PreviewCardList
            rows={rows}
            renderCard={(item) => (
              <PreviewRecordCard
                title={item.data.name || "-"}
                subtitle={`#${item.data.displayId}`}
                fields={buildBudgetCardFields(item.data, t, formatMoney)}
                actions={renderActions(item)}
              />
            )}
          />
          <PreviewTable
            columns={columns}
            rows={rows}
            minWidthClass="min-w-[46rem]"
            renderCell={(item, key) => renderBudgetCell(item.data, key, formatMoney)}
            renderActions={renderActions}
          />
        </>
      )}
      <PreviewPagination paging={paging} />
      {editingRow ? (
        <BudgetRowEditDialog
          key={editingRow.rowId}
          row={editingRow}
          onClose={() => setEditingId(null)}
          onSave={(values) => {
            onUpdateRow(editingRow.rowId, values);
            setEditingId(null);
          }}
        />
      ) : null}
    </div>
  );
}
