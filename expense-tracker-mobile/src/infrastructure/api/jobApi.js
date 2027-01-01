import { v1Api, withIdempotency } from "./v1Client";
import { api } from "@/config/api";
import { safeApiCall } from "@/shared/utils/network/safeApiCall";

export const jobApi = {
  create: (type, payload, config = {}) => {
    const { totalRecords = 0, maxRetries = 3, ...requestConfig } = config;
    return v1Api.post("/api/v1/jobs", {
      type,
      inputPayload: typeof payload === "string" ? payload : JSON.stringify(payload ?? {}),
      totalRecords,
      maxRetries,
    }, withIdempotency(requestConfig));
  },
  get: (jobId, config) => v1Api.get(`/api/v1/jobs/${jobId}`, config),
  list: (params, config) => v1Api.get("/api/v1/jobs", { params, ...config }),
  results: (jobId, config) => v1Api.get(`/api/v1/jobs/${jobId}/results`, config),
  cancel: (jobId, config) => v1Api.post(`/api/v1/jobs/${jobId}/cancel`, {}, withIdempotency(config)),
  downloadArtifact: (jobId, artifactId, config) => 
    safeApiCall(() => api.get(`/api/v1/jobs/${jobId}/artifacts/${artifactId}`, { ...config, responseType: "blob" }))
};
