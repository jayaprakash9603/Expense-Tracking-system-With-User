import { api } from "@/config/api";
import { optionalTargetParams } from "@/infrastructure/api/apiUtils";
import { safeApiCall } from "@/shared/utils/network/safeApiCall";

import { v1Api } from "@/infrastructure/api/v1Client";

export const paymentMethodApi = {
  getAll: (friendId = "") =>
    safeApiCall(() =>
      api.get("/api/payment-methods", {
        params: friendId ? { targetId: friendId } : undefined,
      }),
    ),
  getById: (id, targetId) => safeApiCall(() => api.get(`/api/payment-methods/${id}`, { params: targetId ? { targetId } : undefined })),
  create: (data) => v1Api.post("/api/v1/payment-methods", { items: [data], processingMode: "AUTO" }),
  update: (data, friendId) => safeApiCall(() => api.put(friendId ? `/api/payment-methods/friend/${friendId}` : "/api/payment-methods", data)),
  delete: (id) => safeApiCall(() => api.delete(`/api/payment-methods/${id}`)),
  importExcel: (formData, targetId = "") =>
    safeApiCall(() =>
      api.post("/api/payment-methods/import/excel", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        params: optionalTargetParams(targetId),
      }),
    ),
  importExcelV1: (formData, targetId = "") =>
    v1Api.post("/api/v1/payment-methods/imports", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      params: optionalTargetParams(targetId),
    }),
  createMultipleTracked: (data, targetId = "") =>
    safeApiCall(() =>
      api.post("/api/payment-methods/add-multiple/tracked", data, {
        params: optionalTargetParams(targetId),
      }),
    ),
  createMultipleV1: (data, targetId = "") =>
    v1Api.post("/api/v1/payment-methods", data, {
      params: optionalTargetParams(targetId),
    }),
  pollSaveProgress: (jobId) => safeApiCall(() => api.get(`/api/payment-methods/add-multiple/progress/${jobId}`)),
  getWithExpenses: (params) => safeApiCall(() => api.get("/api/expenses/all-by-payment-method/detailed/filtered", { params })),
  getAnalytics: (data) => safeApiCall(() => api.post("/api/analytics/entity", data)),
};
