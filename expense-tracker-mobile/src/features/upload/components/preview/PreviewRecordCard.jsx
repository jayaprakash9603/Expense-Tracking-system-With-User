import { cn } from "@/lib/utils";
import { AppCard } from "@/shared/components/display/AppCard";

/**
 * Mobile card for one preview row: title/subtitle on top, labelled fields below.
 * Fields with `wide: true` span the full width (used for long text such as comments).
 */
export function PreviewRecordCard({ title, subtitle, fields = [], actions }) {
  return (
    <AppCard padding="default" intent="neutral" className="rounded-lg shadow-sm">
      <div className="flex flex-col gap-3 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{title}</p>
            {subtitle ? <p className="text-xs text-muted-foreground">{subtitle}</p> : null}
          </div>
          {actions}
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          {fields.map((field) => (
            <div key={field.label} className={cn("min-w-0", field.wide && "col-span-2")}>
              <dt className="text-xs text-muted-foreground">{field.label}</dt>
              <dd className={cn("truncate font-medium text-foreground", field.className)}>{field.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </AppCard>
  );
}
