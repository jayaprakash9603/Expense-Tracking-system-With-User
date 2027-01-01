import { cn } from "@/lib/utils";

export function PreviewCardList({ rows, renderCard, className }) {
  return (
    <ul className={cn("flex flex-col gap-3 md:hidden", className)}>
      {rows.map((row) => (
        <li key={row.rowKey}>{renderCard(row)}</li>
      ))}
    </ul>
  );
}
