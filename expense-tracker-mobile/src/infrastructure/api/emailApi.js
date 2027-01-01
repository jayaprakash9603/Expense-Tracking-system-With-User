import { v1Api, withIdempotency } from "./v1Client";

export const emailApi = {
  send: (request, config = {}) => {
    const { processingMode = "AUTO", ...body } = request;
    return v1Api.post(
      `/api/v1/emails?processingMode=${processingMode}`,
      body,
      withIdempotency(config),
    );
  },
};
