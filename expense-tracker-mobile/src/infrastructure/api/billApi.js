import { api } from "@/config/api";
import { optionalTargetParams } from "@/infrastructure/api/apiUtils";
import { safeApiCall } from "@/shared/utils/network/safeApiCall";

import { v1Api } from "@/infrastructure/api/v1Client";

export const billApi = {
  getAll: (params) => safeApiCall(() => api.get("/api/bills", { params })),
  getById: (id) => safeApiCall(() => api.get(`/api/bills/${id}`)),
  create: (data) => v1Api.post("/api/v1/bills", { items: [data], processingMode: "AUTO" }),
  update: (id, data) => safeApiCall(() => api.put(`/api/bills/${id}`, data)),
  delete: (id) => safeApiCall(() => api.delete(`/api/bills/${id}`)),
  markPaid: (id) => safeApiCall(() => api.patch(`/api/bills/${id}/pay`)),
  getUpcoming: (params) => safeApiCall(() => api.get("/api/bills/upcoming", { params })),
  getByExpenseId: (expenseId) => safeApiCall(() => api.get(`/api/bills/expenses/${expenseId}`)),
  importExcel: (formData, targetId = "") =>
    safeApiCall(() =>
      api.post("/api/bills/import/excel", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        params: optionalTargetParams(targetId),
      }),
    ),
  importExcelV1: (formData, targetId = "") =>
    v1Api.post("/api/v1/bills/imports", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      params: optionalTargetParams(targetId),
    }),
  createMultipleTracked: (data, targetId = "") =>
    safeApiCall(() =>
      api.post("/api/bills/add-multiple/tracked", data, {
        params: optionalTargetParams(targetId),
      }),
    ),
  createMultipleV1: (data, targetId = "") =>
    v1Api.post("/api/v1/bills", data, {
      params: optionalTargetParams(targetId),
    }),
  pollSaveProgress: (jobId) => safeApiCall(() => api.get(`/api/bills/add-multiple/progress/${jobId}`)),
  scanReceipt: (formData) => safeApiCall(() => api.post("/api/bills/scan-receipt", formData, { headers: { "Content-Type": "multipart/form-data" } })),
  scanMultipleReceipts: (formData) => safeApiCall(() => api.post("/api/bills/scan-receipt/multiple", formData, { headers: { "Content-Type": "multipart/form-data" } })),
  checkOcrStatus: () => safeApiCall(() => api.get("/api/bills/ocr/status")),
};
