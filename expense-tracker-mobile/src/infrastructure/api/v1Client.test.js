import { describe, it, expect, vi, beforeEach } from "vitest";
import { normalizeV1Envelope, safeV1ApiCall, withIdempotency } from "./v1Client";
import { api } from "@/config/api";

vi.mock("@/config/api", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("v1Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("normalizeV1Envelope", () => {
    it("returns raw data if no success key", () => {
      const data = { id: 1, name: "Test" };
      expect(normalizeV1Envelope(data)).toBe(data);
    });

    it("returns inner data if success key is present", () => {
      const envelope = { success: true, data: { id: 1 } };
      expect(normalizeV1Envelope(envelope)).toEqual({ id: 1 });
    });

    it("returns falsey values as-is", () => {
      expect(normalizeV1Envelope(null)).toBeNull();
      expect(normalizeV1Envelope(undefined)).toBeUndefined();
    });
  });

  describe("safeV1ApiCall", () => {
    it("handles successful response with envelope", async () => {
      api.get.mockResolvedValueOnce({ data: { success: true, data: { id: 123 } } });
      const result = await safeV1ApiCall(() => api.get("/test"));
      expect(result).toEqual({ data: { id: 123 }, error: null });
    });

    it("handles explicit failure envelope as an error", async () => {
      api.get.mockResolvedValueOnce({ data: { success: false, message: "Validation failed" } });
      const result = await safeV1ApiCall(() => api.get("/test"));
      expect(result.data).toBeNull();
      expect(result.error.message).toBe("Validation failed");
      expect(result.error.raw).toEqual({ success: false, message: "Validation failed" });
    });

    it("passes through network errors properly", async () => {
      const error = new Error("Network Error");
      api.get.mockRejectedValueOnce(error);
      const result = await safeV1ApiCall(() => api.get("/test"));
      expect(result.data).toBeNull();
      expect(result.error.message).toBe("Network Error");
    });
  });

  describe("withIdempotency", () => {
    it("injects an Idempotency-Key header", () => {
      const config = withIdempotency({ headers: { "X-Custom": "1" } });
      expect(config.headers["X-Custom"]).toBe("1");
      expect(config.headers["Idempotency-Key"]).toBeDefined();
      expect(typeof config.headers["Idempotency-Key"]).toBe("string");
    });
  });
});
