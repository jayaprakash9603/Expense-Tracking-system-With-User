import { api } from "@/config/api";
import { safeApiCall } from "@/shared/utils/network/safeApiCall";
import { optionalTargetParams } from "@/infrastructure/api/apiUtils";

import { v1Api } from "@/infrastructure/api/v1Client";

export const budgetApi = {
  getAll: (params) => safeApiCall(() => api.get("/api/budgets", { params })),
  getById: (id, targetId = "") =>
    safeApiCall(() =>
      api.get(`/api/budgets/${id}`, {
        params: optionalTargetParams(targetId),
      }),
    ),
  create: (data, targetId = "") =>
    v1Api.post("/api/v1/budgets", { items: [data], processingMode: "AUTO" }, {
        params: optionalTargetParams(targetId),
      }),
  update: (id, data, targetId = "") =>
    safeApiCall(() =>
      api.put(`/api/budgets/${id}`, data, {
        params: optionalTargetParams(targetId),
      }),
    ),
  delete: (id, targetId = "") =>
    safeApiCall(() =>
      api.delete(`/api/budgets/${id}`, {
        params: optionalTargetParams(targetId),
      }),
    ),
  getOverview: () => safeApiCall(() => api.get("/api/budgets/overview")),
  getExpenses: (id, params) =>
    safeApiCall(() => api.get(`/api/budgets/${id}/expenses`, { params })),
  filterByDate: (params) => safeApiCall(() => api.get("/api/budgets/filter-by-date", { params })),
  getByExpenseId: (params) => safeApiCall(() => api.get("/api/budgets/expenses", { params })),
  getReport: (id, targetId = "") =>
    safeApiCall(() =>
      api.get(`/api/budgets/report/${id}`, {
        params: { targetId: targetId || "" },
      }),
    ),
  getDetailedReport: (id, params = {}) => {
    const { targetId = "", ...rest } = params;
    return safeApiCall(() =>
      api.get(`/api/budgets/detailed-report/${id}`, {
        params: { targetId, ...rest },
      }),
    );
  },
  importExcel: (formData, targetId = "") =>
    safeApiCall(() =>
      api.post("/api/budgets/import/excel", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        params: optionalTargetParams(targetId),
      }),
    ),
  importExcelV1: (formData, targetId = "") =>
    v1Api.post("/api/v1/budgets/imports", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      params: optionalTargetParams(targetId),
    }),
  createMultipleTracked: (data, targetId = "") =>
    safeApiCall(() =>
      api.post("/api/budgets/add-multiple/tracked", data, {
        params: optionalTargetParams(targetId),
      }),
    ),
  createMultipleV1: (data, targetId = "") =>
    v1Api.post("/api/v1/budgets", data, {
      params: optionalTargetParams(targetId),
    }),
  pollSaveProgress: (jobId) => safeApiCall(() => api.get(`/api/budgets/add-multiple/progress/${jobId}`)),
  getFilteredReport: (params) =>
    safeApiCall(() => api.get("/api/budgets/all-with-expenses/detailed/filtered", { params })),
};
