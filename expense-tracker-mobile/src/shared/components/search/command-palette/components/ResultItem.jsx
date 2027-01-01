import React from "react";
import { formatDate } from "@/shared/utils/format/dateUtils";
import { AppIcon } from "@/shared/components/display/AppIcon";
import { MappedEntityIcon } from "@/shared/components/icons";
import { formatPaymentMethodName, normalizePaymentMethod } from "@/domain/shared/paymentMethod.utils";
import { resolveSearchIcon, resolveSearchTypeIcon } from "../data/searchIcons";
import { DEFAULT_META_ACCENT, resolvePaymentMethodAccent } from "../data/paymentMethodAccents";

function highlightText(text, query) {
  if (!query?.trim() || !text) return text;

  const queryLower = query.toLowerCase().trim();
  const textStr = String(text);
  const textLower = textStr.toLowerCase();

  if (textLower.includes(queryLower)) {
    const parts = [];
    let lastIndex = 0;
    let searchIndex = 0;

    while ((searchIndex = textLower.indexOf(queryLower, lastIndex)) !== -1) {
      if (searchIndex > lastIndex) {
        parts.push(<span key={`text-${lastIndex}`}>{textStr.slice(lastIndex, searchIndex)}</span>);
      }
      parts.push(
        <span key={`match-${searchIndex}`} className="font-bold text-primary">
          {textStr.slice(searchIndex, searchIndex + queryLower.length)}
        </span>
      );
      lastIndex = searchIndex + queryLower.length;
    }

    if (lastIndex < textStr.length) {
      parts.push(<span key={`text-end`}>{textStr.slice(lastIndex)}</span>);
    }

    return <span>{parts}</span>;
  }

  const matchIndices = [];
  let queryIdx = 0;

  for (let i = 0; i < textLower.length && queryIdx < queryLower.length; i++) {
    if (textLower[i] === queryLower[queryIdx]) {
      matchIndices.push(i);
      queryIdx++;
    }
  }

  if (queryIdx < queryLower.length) {
    return <span>{textStr}</span>;
  }

  const matchSet = new Set(matchIndices);
  const parts = [];
  let i = 0;

  while (i < textStr.length) {
    if (!matchSet.has(i)) {
      const start = i;
      while (i < textStr.length && !matchSet.has(i)) i++;
      parts.push(<span key={`t-${start}`}>{textStr.slice(start, i)}</span>);
    } else {
      const start = i;
      while (i < textStr.length && matchSet.has(i)) i++;
      parts.push(
        <span key={`m-${start}`} className="font-bold text-primary">
          {textStr.slice(start, i)}
        </span>
      );
    }
  }

  return <span>{parts}</span>;
}

function MetaChip({ accent, icon, children }) {
  return (
    <span
      className="inline-flex min-w-0 max-w-full items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium"
      style={{ borderColor: `${accent}55`, backgroundColor: `${accent}1a`, color: accent }}
    >
      {icon}
      <span className="truncate">{children}</span>
    </span>
  );
}

function ExpenseMetaChips({ action }) {
  const paymentValue = normalizePaymentMethod(action.paymentMethod);
  const categoryAccent = action.categoryColor || DEFAULT_META_ACCENT;
  const paymentAccent = resolvePaymentMethodAccent(paymentValue);

  return (
    <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5">
      {action.categoryName ? (
        <MetaChip
          accent={categoryAccent}
          icon={<MappedEntityIcon variant="category" value={action.categoryIcon} renderMode="bare" />}
        >
          {action.categoryName}
        </MetaChip>
      ) : null}
      {paymentValue ? (
        <MetaChip
          accent={paymentAccent}
          icon={<MappedEntityIcon variant="paymentMethod" value={paymentValue} renderMode="bare" />}
        >
          {formatPaymentMethodName(paymentValue)}
        </MetaChip>
      ) : null}
    </div>
  );
}

export function ResultItem({ action, isActive, onClick, onMouseEnter, query, itemRef }) {
  const hasChildren = Array.isArray(action.children) && action.children.length > 0;
  const ActionIcon = action.icon
    ? resolveSearchIcon(action.icon)
    : resolveSearchTypeIcon(action.type);

  const isExpense = action.type === "EXPENSE";
  const isExpenseLike = isExpense || action.type === "BILL";
  const amount = action.amount;
  const date = action.date ? formatDate(action.date) : null;
  const isGain = action.isGain;

  return (
    <button
      ref={itemRef}
      type="button"
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
        isActive ? "bg-primary/10 ring-1 ring-primary/30" : "hover:bg-accent"
      }`}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border/50 bg-primary/10 shadow-sm">
        <AppIcon icon={ActionIcon} size="md" color="primary" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">
          {highlightText(action.name, query)}
        </p>
        {isExpense ? (
          <ExpenseMetaChips action={action} />
        ) : (
          <p className="truncate text-xs text-muted-foreground mt-0.5">
            {action.subtitle ? highlightText(action.subtitle, query) : `${action.section} · ${action.category}`}
          </p>
        )}
      </div>

      {isExpenseLike && (amount || date) && (
        <div className="flex flex-col items-end shrink-0 min-w-[80px]">
          {amount && (
            <span className={`text-[13px] font-semibold leading-tight ${isGain ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
              {amount}
            </span>
          )}
          {date && (
            <span className="text-[11px] text-muted-foreground leading-tight mt-0.5">
              {date}
            </span>
          )}
        </div>
      )}

      {action.type && action.type !== "ACTION" && action.type !== "EXPENSE" && (
        <span className="rounded-md bg-primary/10 px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-primary shrink-0 ml-2">
          {action.type.replace("_", " ")}
        </span>
      )}

      {(!action.type || action.type === "ACTION") && (
        <span className="rounded-md border border-border/60 bg-background px-2 py-1 text-[0.625rem] text-muted-foreground shrink-0 ml-2">
          {action.category}
        </span>
      )}

      {hasChildren ? <span className="text-xs text-muted-foreground shrink-0 ml-2">&gt;</span> : null}
    </button>
  );
}

export default ResultItem;
