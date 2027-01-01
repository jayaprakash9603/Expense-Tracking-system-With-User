import { cn } from "@/lib/utils";

export function FlowExpenseCardsEmptyState({ className, title, hint }) {
  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-4 py-16 text-center sm:py-20",
        className,
      )}
    >
      <p className="text-base font-semibold text-foreground sm:text-lg">{title}</p>
      <p className="max-w-sm text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}
