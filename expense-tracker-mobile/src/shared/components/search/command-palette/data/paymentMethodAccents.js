export const DEFAULT_META_ACCENT = "#64748b";

const PAYMENT_METHOD_ACCENTS = {
  cash: "#84cc16",
  creditNeedToPaid: "#f97316",
  creditPaid: "#06b6d4",
};

export function resolvePaymentMethodAccent(value) {
  return PAYMENT_METHOD_ACCENTS[value] || DEFAULT_META_ACCENT;
}
