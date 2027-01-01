// Display label for a payment method key, matching the web app's
// formatPaymentMethodName (e.g. creditNeedToPaid -> "Credit Due").
export function formatPaymentMethodLabel(value) {
  const key = String(value || "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/_/g, "");
  switch (key) {
    case "cash":
      return "Cash";
    case "creditneedtopaid":
    case "creditdue":
    case "creditneedtopay":
      return "Credit Due";
    case "creditpaid":
      return "Credit Paid";
    default:
      return String(value || "")
        .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
        .replace(/^./, (str) => str.toUpperCase())
        .trim();
  }
}
