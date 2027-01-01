const toAmount = (value) => Math.abs(Number(value) || 0);

const toTrendDirection = (trend) => (String(trend || "").toLowerCase() === "decrease" ? "down" : "up");

const toComparison = (comparison) => ({
  percentage: comparison?.percentageChange || null,
  trendDirection: toTrendDirection(comparison?.trend),
});

export function buildDashboardKpiMetrics(summary = {}) {
  const billPayment = summary.creditBillPaymentComparison || {};

  return {
    totalBalance: {
      amount: Number(summary.remainingBudget) || 0,
      ...toComparison(summary.remainingBudgetComparison),
    },
    monthlySpending: {
      amount: toAmount(summary.currentMonthLosses),
      ...toComparison(summary.currentMonthLossesComparison),
    },
    creditDue: {
      amount: toAmount(summary.totalCreditDue),
      ...toComparison(summary.totalCreditDueComparison),
    },
    creditBillPaid: {
      amount: toAmount(billPayment.currentMonthBillPaid ?? billPayment.lastCreditBillPaid),
      ...toComparison(billPayment),
    },
  };
}
