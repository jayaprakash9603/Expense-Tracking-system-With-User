import { useMemo, useState } from "react";

import {
  PAYMENT_PREVIEW_COLUMNS,
  buildPaymentCardFields,
  renderPaymentCell,
} from "@/features/upload/components/preview/paymentPreviewCells";
import { PaymentRowEditDialog } from "@/features/upload/components/preview/PaymentRowEditDialog";
import { PreviewCardList } from "@/features/upload/components/preview/PreviewCardList";
import { PreviewPagination } from "@/features/upload/components/preview/PreviewPagination";
import { PreviewRecordCard } from "@/features/upload/components/preview/PreviewRecordCard";
import { PreviewRowActions } from "@/features/upload/components/preview/PreviewRowActions";
import { PreviewTable } from "@/features/upload/components/preview/PreviewTable";
import { PreviewToolbar } from "@/features/upload/components/preview/PreviewToolbar";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

export function PaymentPreview({ paging, search, onSearchChange, onUpdateRow, onDeleteRow }) {
  const { t } = useLanguage();
  const [editingId, setEditingId] = useState(null);

  const rows = useMemo(
    () => paging.pageItems.map((row) => ({ rowKey: row.rowId, data: row })),
    [paging.pageItems],
  );

  const columns = useMemo(
    () => PAYMENT_PREVIEW_COLUMNS.map((column) => ({ ...column, label: t(column.labelKey) })),
    [t],
  );

  const editingRow = paging.pageItems.find((row) => row.rowId === editingId);

  const toggleGlobal = (rowId) => (checked) => onUpdateRow(rowId, { global: checked });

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
        placeholder={t("upload.preview.searchPayments")}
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
                fields={buildPaymentCardFields(item.data, t, toggleGlobal(item.rowKey))}
                actions={renderActions(item)}
              />
            )}
          />
          <PreviewTable
            columns={columns}
            rows={rows}
            minWidthClass="min-w-[56rem]"
            renderCell={(item, key) => renderPaymentCell(item.data, key, t, toggleGlobal(item.rowKey))}
            renderActions={renderActions}
          />
        </>
      )}
      <PreviewPagination paging={paging} />
      {editingRow ? (
        <PaymentRowEditDialog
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
