import axios from "axios";
import { api } from "../../config/api";
import { flagAndDispatchError } from "./errorHandling";

const isCanceledError = (err) =>
  axios.isCancel(err) ||
  err?.code === "ERR_CANCELED" ||
  err?.message === "canceled" ||
  err?.name === "CanceledError";

export async function fetchDailySpending(params = {}, options = {}) {
  try {
    const { signal } = options;
    const res = await api.get("/api/expenses/daily-spending", {
      params,
      signal,
    });
    const raw = res.data?.dailySpending ?? res.data ?? [];
    return (Array.isArray(raw) ? raw : []).map((item) => ({
      day: item.day ?? item.date ?? item.label ?? "",
      spending: Number(item.spending ?? item.amount ?? item.value ?? 0),
    }));
  } catch (err) {
    if (isCanceledError(err)) return [];
    throw flagAndDispatchError(err);
  }
}

export async function fetchExpenseSummary(params = {}) {
  try {
    const res = await api.get("/api/expenses/summary-expenses", { params });
    return res.data ?? {};
  } catch (err) {
    if (isCanceledError(err)) return {};
    throw flagAndDispatchError(err);
  }
}

export async function fetchMonthlyExpenses(params = {}, options = {}) {
  try {
    const { signal } = options;
    const res = await api.get("/api/expenses/monthly", { params, signal });
    return res.data ?? [];
  } catch (err) {
    if (isCanceledError(err)) return [];
    throw flagAndDispatchError(err);
  }
}

export async function fetchPaymentMethods(params = {}) {
  try {
    const res = await api.get(
      "/api/expenses/all-by-payment-method/detailed/filtered",
      {
        params,
      }
    );

    return res.data ?? {};
  } catch (err) {
    if (isCanceledError(err)) return {};
    throw flagAndDispatchError(err);
  }
}

export async function fetchCategoriesSummary(params = {}) {
  try {

    const res = await api.get(
      "/api/expenses/all-by-categories/detailed/filtered",
      { params }
    );
    return res.data ?? {};
  } catch (err) {
    if (isCanceledError(err)) return {};
    throw flagAndDispatchError(err);
  }
}

export async function fetchPaymentSummary(params = {}) {
  try {

    const res = await api.get(
      "/api/expenses/all-by-payment-method/detailed/filtered",
      { params }
    );
    return res.data ?? {};
  } catch (err) {
    if (isCanceledError(err)) return {};
    throw flagAndDispatchError(err);
  }
}

export default fetchDailySpending;
