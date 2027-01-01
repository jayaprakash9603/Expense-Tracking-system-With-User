import { useMemo, useState } from "react";

import {
  EXPENSE_PREVIEW_COLUMNS,
  buildExpenseCardFields,
  renderExpenseCell,
} from "@/features/upload/components/preview/expensePreviewCells";
import { ExpenseRowEditDialog } from "@/features/upload/components/preview/ExpenseRowEditDialog";
import { PreviewCardList } from "@/features/upload/components/preview/PreviewCardList";
import { PreviewPagination } from "@/features/upload/components/preview/PreviewPagination";
import { PreviewRecordCard } from "@/features/upload/components/preview/PreviewRecordCard";
import { PreviewRowActions } from "@/features/upload/components/preview/PreviewRowActions";
import { PreviewTable } from "@/features/upload/components/preview/PreviewTable";
import { PreviewToolbar } from "@/features/upload/components/preview/PreviewToolbar";
import { getExpenseRowKey } from "@/features/upload/utils/expenseRows";
import { buildExpenseRowView } from "@/features/upload/utils/expenseRowView";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useMoneyFormatter } from "@/shared/hooks/settings/useMoneyFormatter";
import { formatDate } from "@/shared/utils/format/dateUtils";

export function ExpensePreview({
  paging,
  search,
  onSearchChange,
  onUpdateEntry,
  onDeleteEntry,
  onDuplicateEntry,
}) {
  const { t } = useLanguage();
  const { format } = useMoneyFormatter();
  const [editingKey, setEditingKey] = useState(null);

  const rows = useMemo(
    () =>
      paging.pageItems.map((entry) => ({
        rowKey: getExpenseRowKey(entry),
        entry,
        view: buildExpenseRowView(entry, { formatMoney: format, formatDate }),
      })),
    [paging.pageItems, format],
  );

  const columns = useMemo(
    () => EXPENSE_PREVIEW_COLUMNS.map((column) => ({ ...column, label: t(column.labelKey) })),
    [t],
  );

  const editingRow = rows.find((row) => row.rowKey === editingKey);

  const renderActions = (row) => (
    <PreviewRowActions
      onEdit={() => setEditingKey(row.rowKey)}
      onCopy={() => onDuplicateEntry(row.rowKey)}
      onDelete={() => onDeleteEntry(row.rowKey)}
    />
  );

  return (
    <div className="flex flex-col gap-3">
      <PreviewToolbar
        value={search}
        onChange={onSearchChange}
        placeholder={t("upload.preview.searchExpenses")}
      />
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("upload.preview.noMatches")}</p>
      ) : (
        <>
          <PreviewCardList
            rows={rows}
            renderCard={(row) => (
              <PreviewRecordCard
                title={row.view.name}
                subtitle={row.view.date}
                fields={buildExpenseCardFields(row.view, t)}
                actions={renderActions(row)}
              />
            )}
          />
          <PreviewTable
            columns={columns}
            rows={rows}
            minWidthClass="min-w-[60rem]"
            renderCell={(row, key) => renderExpenseCell(row, key, t)}
            renderActions={renderActions}
          />
        </>
      )}
      <PreviewPagination paging={paging} />
      {editingRow ? (
        <ExpenseRowEditDialog
          key={editingRow.rowKey}
          entry={editingRow.entry}
          onClose={() => setEditingKey(null)}
          onSave={(values) => {
            onUpdateEntry(editingRow.rowKey, values);
            setEditingKey(null);
          }}
        />
      ) : null}
    </div>
  );
}
