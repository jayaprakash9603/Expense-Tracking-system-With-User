import { api } from "@/config/api";
import { optionalTargetParams } from "@/infrastructure/api/apiUtils";
import { safeApiCall } from "@/shared/utils/network/safeApiCall";

export const billApi = {
  getAll: (params) => safeApiCall(() => api.get("/api/bills", { params })),
  getById: (id) => safeApiCall(() => api.get(`/api/bills/${id}`)),
  create: (data) => safeApiCall(() => api.post("/api/bills", data)),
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
  createMultipleTracked: (data, targetId = "") =>
    safeApiCall(() =>
      api.post("/api/bills/add-multiple/tracked", data, {
        params: optionalTargetParams(targetId),
      }),
    ),
  pollSaveProgress: (jobId) => safeApiCall(() => api.get(`/api/bills/add-multiple/progress/${jobId}`)),
  scanReceipt: (formData) => safeApiCall(() => api.post("/api/bills/scan-receipt", formData, { headers: { "Content-Type": "multipart/form-data" } })),
  scanMultipleReceipts: (formData) => safeApiCall(() => api.post("/api/bills/scan-receipt/multiple", formData, { headers: { "Content-Type": "multipart/form-data" } })),
  checkOcrStatus: () => safeApiCall(() => api.get("/api/bills/ocr/status")),
};
