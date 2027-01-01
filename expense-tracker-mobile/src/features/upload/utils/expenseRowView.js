/**
 * Turns a parsed expense row into display strings. Pure so the card and table
 * layouts share the same formatting rules.
 */
export function buildExpenseRowView(entry, { formatMoney, formatDate }) {
  const details = entry.expense ?? {};
  const type = String(details.type ?? "").trim().toLowerCase();

  return {
    date: entry.date ? formatDate(entry.date) : "-",
    name: details.expenseName || "-",
    amount: formatMoney(details.amount),
    type,
    isGain: type === "gain",
    paymentMethod: details.paymentMethod || "-",
    netAmount: formatMoney(details.netAmount),
    comments: details.comments || "-",
    creditDue: formatMoney(details.creditDue),
    hasCreditDue: Number(details.creditDue) > 0,
  };
}
