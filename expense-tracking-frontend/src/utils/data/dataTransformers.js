export function normalizePaymentMethodData(rawData) {
  if (!rawData) return null;

  if (
    typeof rawData === "object" &&
    Array.isArray(rawData.labels) &&
    rawData.datasets?.[0]?.data &&
    Array.isArray(rawData.datasets[0].data)
  ) {
    return {
      labels: rawData.labels,
      datasets: [{ data: rawData.datasets[0].data }],
    };
  }

  if (Array.isArray(rawData)) {
    const labels = [];
    const values = [];
    rawData.forEach((item) => {
      const label = (item.label ?? item.name ?? item.method ?? "").toString();
      const value = Number(
        item.amount ?? item.total ?? item.value ?? item.count ?? 0
      );
      if (label) {
        labels.push(label);
        values.push(Number.isFinite(value) ? value : 0);
      }
    });
    return labels.length ? { labels, datasets: [{ data: values }] } : null;
  }

  if (typeof rawData === "object") {

    if (rawData.summary?.paymentMethodTotals) {
      const totals = rawData.summary.paymentMethodTotals;
      const labels = Object.keys(totals);
      const values = labels.map((k) => Number(totals[k] ?? 0));
      return labels.length ? { labels, datasets: [{ data: values }] } : null;
    }

    const methodKeys = Object.keys(rawData).filter((k) => k !== "summary");
    const hasTotals = methodKeys.some(
      (k) => rawData[k] && (rawData[k].totalAmount || rawData[k].total)
    );

    if (hasTotals) {
      const labels = [];
      const values = [];
      methodKeys.forEach((k) => {
        const block = rawData[k] || {};
        const val = Number(block.totalAmount ?? block.total ?? 0) || 0;
        labels.push(k);
        values.push(val);
      });
      return labels.length ? { labels, datasets: [{ data: values }] } : null;
    }

    const labels = Object.keys(rawData);
    const values = labels.map((k) => Number(rawData[k] ?? 0));
    return labels.length ? { labels, datasets: [{ data: values }] } : null;
  }

  return null;
}

export function normalizeCategoryData(rawData) {
  if (!rawData) return { items: [], total: 0 };

  if (Array.isArray(rawData)) {
    const items = rawData.map((d) => ({
      name: d.name,
      value: Number(d.value) || 0,
    }));
    const total = items.reduce((sum, item) => sum + item.value, 0);
    return { items, total };
  }

  if (typeof rawData === "object" && rawData.summary?.categoryTotals) {
    const totals = rawData.summary.categoryTotals;
    const items = Object.keys(totals).map((k) => ({
      name: k,
      value: Number(totals[k]) || 0,
    }));
    const total = Number(rawData.summary.totalAmount || 0);
    return { items, total };
  }

  return { items: [], total: 0 };
}

export function extractDataByKey(rawData, key, defaultValue = []) {
  if (!rawData || typeof rawData !== "object") return defaultValue;
  return rawData[key] ?? defaultValue;
}

export function buildFriendlyLabel(key) {
  const labelMap = {
    creditNeedToPaid: "Credit (Due)",
    cash: "Cash",
    upi: "UPI",
    card: "Card",
    creditCard: "Credit Card",
    debitCard: "Debit Card",
    netBanking: "Net Banking",
  };

  return (
    labelMap[key] ||
    key
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .trim()
  );
}

export function applyFriendlyLabels(data) {
  if (!data || !data.labels) return data;

  return {
    ...data,
    labels: data.labels.map(buildFriendlyLabel),
  };
}
