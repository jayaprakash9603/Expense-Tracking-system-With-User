import { api } from "@/config/api";
import { safeApiCall } from "@/shared/utils/network/safeApiCall";

export function normalizeV1Envelope(responseData) {
  if (responseData && typeof responseData === "object" && "success" in responseData) {
    return responseData.data;
  }
  return responseData;
}

export async function safeV1ApiCall(apiCallFn) {
  const result = await safeApiCall(apiCallFn);
  if (result.error) return result;
  
  const rawData = result.data;
  if (rawData && typeof rawData === "object" && "success" in rawData) {
    if (!rawData.success) {
      return { 
        data: null, 
        error: { 
          message: rawData.message || "API Error", 
          status: rawData.status, 
          raw: rawData 
        } 
      };
    }
  }
  
  return { data: normalizeV1Envelope(result.data), error: null };
}

export function withIdempotency(config = {}) {
  return {
    ...config,
    headers: {
      ...config.headers,
      "Idempotency-Key": config.idempotencyKey || crypto.randomUUID(),
    },
  };
}

export const v1Api = {
  get: (url, config) => safeV1ApiCall(() => api.get(url, config)),
  post: (url, data, config) => safeV1ApiCall(() => api.post(url, data, config)),
  put: (url, data, config) => safeV1ApiCall(() => api.put(url, data, config)),
  delete: (url, config) => safeV1ApiCall(() => api.delete(url, config)),
};
