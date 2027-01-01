import { format } from "date-fns";

export function formatDateLabel(label) {
  if (!label || typeof label !== "string") return label;
  try {
    if (label.includes("-")) return format(new Date(label), "MMM dd, yyyy").toUpperCase();
  } catch {
    return label;
  }
  return label;
}

export function resolveDisplayTotals(payload, tooltipSelectedType) {
  const expenseEntry = payload.find((p) => p.dataKey === "expense");
  const incomeEntry = payload.find((p) => p.dataKey === "income");
  const hasDual = Boolean(expenseEntry && incomeEntry);
  const amountEntry =
    payload.find((p) => p.dataKey === "expense" || p.dataKey === "amount") || payload[0];
  if (hasDual) {
    return {
      spending: Number(expenseEntry?.value ?? 0),
      income: Number(incomeEntry?.value ?? 0),
    };
  }
  const v = Number(amountEntry?.value ?? 0);
  if (tooltipSelectedType === "gain") {
    return { spending: 0, income: v };
  }
  return { spending: v, income: 0 };
}

export function resolveTooltipPositionStyle(coordinate, viewBox) {
  const chartWidth = viewBox?.width || 400;
  const cursorX = coordinate?.x || 0;
  const showOnLeft = cursorX > chartWidth * 0.4;
  return showOnLeft
    ? { transform: "translateX(-100%)", marginLeft: "-0.75rem" }
    : { marginLeft: "0.75rem" };
}
