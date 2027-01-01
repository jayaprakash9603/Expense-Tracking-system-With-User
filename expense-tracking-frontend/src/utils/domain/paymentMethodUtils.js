export const formatPaymentMethodName = (name) => {
  const n = String(name || "")
    .toLowerCase()
    .trim();

  switch (n) {
    case "cash":
    case "cash ":
      return "Cash";
    case "creditneedtopaid":
    case "credit due":
    case "credit need to paid":
    case "credit need to pay":
    case "creditneedtopay":
      return "Credit Due";
    case "creditpaid":
    case "credit paid":
      return "Credit Paid";
    default:
      return String(name || "")
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (str) => str.toUpperCase())
        .trim();
  }
};

export const normalizePaymentMethod = (name) => {
  const raw = String(name || "").trim();
  const key = raw.toLowerCase().replace(/\s+/g, "").replace(/_/g, "");

  switch (key) {
    case "creditneedtopaid":
    case "creditdue":
    case "creditneedtopay":
      return "creditNeedToPaid";
    case "creditpaid":
      return "creditPaid";
    case "cash":
      return "cash";
    default:
      return raw;
  }
};

export const getDefaultPaymentMethods = () => [
  { name: "cash", label: "Cash", type: "expense" },
  { name: "creditNeedToPaid", label: "Credit Due", type: "expense" },
  { name: "creditPaid", label: "Credit Paid", type: "expense" },
  { name: "cash", label: "Cash", type: "income" },
  { name: "creditPaid", label: "Credit Paid", type: "income" },
  { name: "creditNeedToPaid", label: "Credit Due", type: "income" },
];

export const filterPaymentMethodsByType = (paymentMethods, transactionType) => {
  if (!Array.isArray(paymentMethods) || paymentMethods.length === 0) {
    return [];
  }

  if (transactionType === "gain") {
    return paymentMethods;
  }

  if (transactionType === "loss") {
    return paymentMethods.filter(
      (pm) => pm.type && pm.type.toLowerCase() === "expense"
    );
  }

  return paymentMethods;
};

export const transformPaymentMethodToOption = (paymentMethod) => ({
  value: normalizePaymentMethod(paymentMethod.name),
  label: formatPaymentMethodName(paymentMethod.name),
  type: paymentMethod.type,
  original: paymentMethod,
});

export const processPaymentMethods = (
  paymentMethods,
  transactionType,
  useDefaults = true
) => {
  let availableMethods = [];

  if (Array.isArray(paymentMethods) && paymentMethods.length > 0) {
    const filtered = filterPaymentMethodsByType(
      paymentMethods,
      transactionType
    );
    availableMethods = filtered.map(transformPaymentMethodToOption);
  }

  if (availableMethods.length === 0 && useDefaults) {
    const defaultMethods = getDefaultPaymentMethods();
    const filtered = filterPaymentMethodsByType(
      defaultMethods,
      transactionType
    );
    availableMethods = filtered.map(transformPaymentMethodToOption);
  }

  const deduplicatedMap = new Map();
  availableMethods.forEach((method) => {
    if (!deduplicatedMap.has(method.value)) {
      deduplicatedMap.set(method.value, method);
    }
  });

  return Array.from(deduplicatedMap.values());
};

export const findPaymentMethodByValue = (options, value) => {
  if (!Array.isArray(options) || !value) {
    return null;
  }

  const normalizedValue = normalizePaymentMethod(value);
  return options.find((option) => option.value === normalizedValue) || null;
};

export const isPaymentMethodValidForType = (
  paymentMethod,
  transactionType,
  availableOptions
) => {
  if (!paymentMethod || !availableOptions || availableOptions.length === 0) {
    return false;
  }

  const normalizedValue = normalizePaymentMethod(paymentMethod);
  return availableOptions.some((option) => option.value === normalizedValue);
};

export const getFirstValidPaymentMethod = (options) => {
  if (!Array.isArray(options) || options.length === 0) {
    return "cash";
  }

  return normalizePaymentMethod(options[0]?.value || "cash");
};

export const arePaymentMethodsEqual = (option, value) => {
  if (!option || !value) {
    return false;
  }

  return option.value === value.value || option.label === value.label;
};

export const getPaymentMethodDisplayLabel = (paymentMethod) => {
  if (!paymentMethod) {
    return "";
  }

  if (typeof paymentMethod === "string") {
    return formatPaymentMethodName(paymentMethod);
  }

  return (
    paymentMethod.label ||
    formatPaymentMethodName(paymentMethod.value || paymentMethod.name || "")
  );
};

export const isValidPaymentMethod = (paymentMethod) => {
  if (!paymentMethod || typeof paymentMethod !== "object") {
    return false;
  }

  return !!(paymentMethod.name || paymentMethod.value) && !!paymentMethod.type;
};
