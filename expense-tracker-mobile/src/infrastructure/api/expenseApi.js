import { api } from "@/config/api";
import { optionalTargetParams } from "@/infrastructure/api/apiUtils";
import { safeApiCall } from "@/shared/utils/network/safeApiCall";

import { v1Api } from "@/infrastructure/api/v1Client";

const EXPENSES_V1 = "/api/v1/expenses";

const unwrapFirstItem = ({ data, error }) => {
  if (error) return { data: null, error };
  return { data: Array.isArray(data) ? (data[0] ?? null) : data, error: null };
};

export const expenseApi = {
  getAll: (params) => safeApiCall(() => api.get("/api/expenses/fetch-expenses", { params })),
  getPaginated: (params) => safeApiCall(() => api.get("/api/expenses/fetch-expenses-paginated", { params })),
  getById: (id, targetId = "") =>
    safeApiCall(() =>
      api.get(`/api/expenses/expense/${id}/detailed`, {
        params: optionalTargetParams(targetId),
      }),
    ),
  create: (data, targetId = "") =>
    v1Api
      .post(EXPENSES_V1, { items: [data], processingMode: "SYNC" }, {
        params: optionalTargetParams(targetId),
      })
      .then(unwrapFirstItem),
  createMany: (items, targetId = "") =>
    v1Api.post(EXPENSES_V1, { items, processingMode: "ASYNC" }, {
      params: optionalTargetParams(targetId),
    }),
  update: (id, data, targetId = "") =>
    safeApiCall(() =>
      api.put(`/api/expenses/edit-expense/${id}`, data, {
        params: optionalTargetParams(targetId),
      }),
    ),
  delete: (id, targetId = "") =>
    v1Api.delete(`${EXPENSES_V1}/${id}`, { params: optionalTargetParams(targetId) }),
  getDailySpending: (params) => safeApiCall(() => api.get("/api/expenses/cashflow", { params })),
  getMonthlyTotals: (params) => safeApiCall(() => api.get("/api/expenses/monthly", { params })),
  search: (query, params) => safeApiCall(() => api.get("/api/expenses/fetch-expenses", { params: { query, ...params } })),
  getByCategory: (categoryId, params) => safeApiCall(() => api.get(`/api/expenses/category/${categoryId}`, { params })),
  exportData: (params) => safeApiCall(() => api.get("/api/expenses/export", { params, responseType: "blob" })),
  getSuggestions: (data) => safeApiCall(() => api.post("/api/expenses/top-expense-names", data)),
  getGroupedByDate: (params) => safeApiCall(() => api.get("/api/expenses/groupedByDate", { params })),
  getSummary: (params) => safeApiCall(() => api.get("/api/expenses/summary-expenses", { params })),
  copy: (id) => safeApiCall(() => api.post(`/api/expenses/${id}/copy`)),
  editMultiple: (data) => safeApiCall(() => api.put("/api/expenses/edit-multiple", data)),
  deleteMultiple: (ids) => safeApiCall(() => api.delete("/api/expenses/delete-multiple", { data: ids })),
  getPrevious: (name, date, targetId = "") =>
    safeApiCall(() =>
      api.get(`/api/expenses/before/${name}/${date}`, {
        params: optionalTargetParams(targetId),
      }),
    ),
  upload: (formData, targetId = "") =>
    safeApiCall(() =>
      api.post("/api/expenses/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        params: optionalTargetParams(targetId),
      }),
    ),
  uploadCategories: (formData, targetId = "") =>
    safeApiCall(() =>
      api.post("/api/expenses/upload-categories", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        params: optionalTargetParams(targetId),
      }),
    ),
  createMultiple: (data) => safeApiCall(() => api.post("/api/expenses/add-multiple", data)),
  createMultipleTracked: (data, targetId = "") =>
    safeApiCall(() =>
      api.post("/api/expenses/add-multiple/tracked", data, {
        params: optionalTargetParams(targetId),
      }),
    ),
  uploadTracked: (formData, targetId = "") =>
    safeApiCall(() =>
      api.post("/api/expenses/upload/tracked", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        params: optionalTargetParams(targetId),
      }),
    ),
  uploadV1: (formData, targetId = "") =>
    v1Api.post(`${EXPENSES_V1}/imports`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      params: optionalTargetParams(targetId),
    }),
  getImportStatus: (jobId) => v1Api.get(`${EXPENSES_V1}/imports/${jobId}`),
  getImportResult: (jobId) => v1Api.get(`${EXPENSES_V1}/imports/${jobId}/result`),
  pollUploadProgress: (jobId) => safeApiCall(() => api.get(`/api/expenses/upload/tracked/progress/${jobId}`)),
  fetchUploadResult: (jobId) => safeApiCall(() => api.get(`/api/expenses/upload/tracked/result/${jobId}`)),
  pollSaveProgress: (jobId) => safeApiCall(() => api.get(`/api/expenses/add-multiple/progress/${jobId}`)),
  getByDate: (params) => safeApiCall(() => api.get("/api/expenses/fetch-expenses-by-date", { params })),
  getByParticularDate: (params) => safeApiCall(() => api.get("/api/expenses/particular-date", { params })),
  getCategoriesDetailed: (params) => safeApiCall(() => api.get("/api/expenses/all-by-categories/detailed/filtered", { params })),
  getByPaymentMethod: (params) => safeApiCall(() => api.get("/api/expenses/all-by-payment-method/detailed/filtered", { params })),
};
