import { cn } from "@/lib/utils";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";

/**
 * Desktop/tablet grid table (md and up). Columns carry a `width` track size and
 * a translated `label`; `renderCell` returns the cell content for a row.
 */
export function PreviewTable({ columns, rows, renderCell, renderActions, minWidthClass = "min-w-[56rem]", className }) {
  const { t } = useLanguage();
  const gridTemplate = [...columns.map((column) => column.width), "auto"].join(" ");

  return (
    <div className={cn("hidden overflow-x-auto rounded-lg border border-border md:block", className)}>
      <div role="table" className={cn("text-sm", minWidthClass)}>
        <div
          role="row"
          className="grid items-center gap-3 border-b border-border bg-muted/50 px-3 py-2.5 text-xs font-medium uppercase tracking-wide text-muted-foreground"
          style={{ gridTemplateColumns: gridTemplate }}
        >
          {columns.map((column) => (
            <div key={column.key} role="columnheader" className="min-w-0 truncate">
              {column.label}
            </div>
          ))}
          <div role="columnheader" className="text-right">
            {t("upload.fields.actions")}
          </div>
        </div>
        {rows.map((row) => (
          <div
            key={row.rowKey}
            role="row"
            className="grid items-center gap-3 border-b border-border px-3 py-2 last:border-b-0 hover:bg-muted/30"
            style={{ gridTemplateColumns: gridTemplate }}
          >
            {columns.map((column) => (
              <div key={column.key} role="cell" className="min-w-0 truncate">
                {renderCell(row, column.key)}
              </div>
            ))}
            <div role="cell" className="flex justify-end">
              {renderActions(row)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
