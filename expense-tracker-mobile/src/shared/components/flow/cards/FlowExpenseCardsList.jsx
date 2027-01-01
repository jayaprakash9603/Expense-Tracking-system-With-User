import { ExpenseCard } from "@/features/expenses/components/list/ExpenseCard";
import { cn } from "@/lib/utils";
import { toExpenseCardItem } from "./flowExpenseCardsData";

export const DEFAULT_LIST_SCROLL_CLASS =
  "flex flex-col min-h-0 flex-1 gap-2 sm:gap-3 overflow-y-auto overflow-x-hidden overscroll-contain theme-scrollbar pr-1 pb-4";

function DateGroupHeader({ displayDate, first }) {
  return (
    <div className={cn("flex items-center gap-3", first ? "mb-2" : "my-3")}>
      <div className="flex-1 h-0.5 bg-gradient-to-r from-transparent to-primary/40" />
      <span className="text-xs font-semibold text-primary bg-primary/10 border border-primary/30 px-3 py-1 rounded-full whitespace-nowrap">
        {displayDate}
      </span>
      <div className="flex-1 h-0.5 bg-gradient-to-l from-transparent to-primary/40" />
    </div>
  );
}

export function FlowExpenseCardsList({
  scrollRef,
  dateGroups,
  listContainerClassName,
  selectedId,
  setSelectedId,
  onCardClick,
  onEdit,
  onDelete,
}) {
  return (
    <div ref={scrollRef} className={listContainerClassName || DEFAULT_LIST_SCROLL_CLASS}>
      {dateGroups.map((group, groupIdx) => (
        <div key={group.dateKey} data-date-key={group.dateKey}>
          <DateGroupHeader displayDate={group.displayDate} first={groupIdx === 0} />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3 items-start">
            {group.expenses.map((expense) => {
              const cardId = expense.id ?? expense.expenseId;
              return (
                <ExpenseCard
                  key={cardId}
                  expense={toExpenseCardItem(expense)}
                  selected={selectedId === cardId}
                  onSelect={() => setSelectedId((cur) => (cur === cardId ? null : cardId))}
                  onOpen={() => onCardClick?.(expense)}
                  onEdit={onEdit ? () => onEdit(expense) : undefined}
                  onDelete={onDelete ? () => onDelete(expense) : undefined}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
