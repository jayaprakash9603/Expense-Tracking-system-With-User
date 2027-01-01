import { api } from "@/config/api";
import { optionalTargetParams } from "@/infrastructure/api/apiUtils";
import { safeApiCall } from "@/shared/utils/network/safeApiCall";
import { normalizeApiList } from "@/shared/utils/api/normalizeApiList";

async function fetchCategoriesList(params) {
  const result = await safeApiCall(() => api.get("/api/categories", { params }));
  if (result.error) {
    return result;
  }
  const list = normalizeApiList(result.data, "data", "content");
  return { data: list, error: null };
}

import { v1Api } from "@/infrastructure/api/v1Client";

export const categoryApi = {
  getAll: (params) => v1Api.get("/api/v1/categories", { params }),
  getById: (id) => v1Api.get(`/api/v1/categories/${id}`),
  create: (data) => v1Api.post("/api/v1/categories", { items: [data], processingMode: "AUTO" }),
  createMultiple: (data, targetId = "") =>
    safeApiCall(() =>
      api.post("/api/categories/bulk", data, {
        params: optionalTargetParams(targetId),
      }),
    ),
  createMultipleV1: (data, targetId = "") =>
    v1Api.post("/api/v1/categories", data, {
      params: optionalTargetParams(targetId),
    }),
  update: (id, data) => safeApiCall(() => api.put(`/api/categories/${id}`, data)),
  delete: (id) => safeApiCall(() => api.delete(`/api/categories/${id}`)),
  getAnalytics: (id, params) => safeApiCall(() => api.get(`/api/categories/${id}/analytics`, { params })),
  getFlow: (params) => safeApiCall(() => api.get("/api/categories/flow", { params })),
};
