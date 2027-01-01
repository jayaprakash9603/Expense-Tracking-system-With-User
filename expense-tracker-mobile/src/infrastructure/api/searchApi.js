import { api } from "@/config/api";
import { safeApiCall } from "@/shared/utils/network/safeApiCall";

export const searchApi = {
  search: ({ query, limit = 20, offset = 0, mode = "USER", sections } = {}) =>
    safeApiCall(() =>
      api.get("/api/search", {
        params: {
          q: query,
          limit,
          offset,
          mode,
          sections,
        },
      }),
    ),
};

export default searchApi;
