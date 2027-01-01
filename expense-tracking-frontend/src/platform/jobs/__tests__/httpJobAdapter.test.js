import { describe, it, expect, vi } from "vitest";
import { createHttpJobAdapter } from "../adapters/httpJobAdapter";

describe("httpJobAdapter", () => {
  it("creates a job with idempotency key", async () => {
    const mockHttpPort = {
      request: vi.fn().mockResolvedValue({ data: { jobId: "job-123", status: "PENDING" } }),
    };
    const adapter = createHttpJobAdapter({ httpPort: mockHttpPort });

    const result = await adapter.createJob("BULK_UPLOAD", { items: [] }, { idempotencyKey: "idem-456" });
    
    expect(mockHttpPort.request).toHaveBeenCalledWith({
      endpointId: "jobs.create",
      body: { type: "BULK_UPLOAD", payload: { items: [] } },
      idempotencyKey: "idem-456",
    });
    expect(result.jobId).toBe("job-123");
  });

  it("lists jobs", async () => {
    const mockHttpPort = {
      request: vi.fn().mockResolvedValue({ data: { items: [{ jobId: "job-123" }] } }),
    };
    const adapter = createHttpJobAdapter({ httpPort: mockHttpPort });

    const result = await adapter.listJobs({ status: "COMPLETED" });
    
    expect(mockHttpPort.request).toHaveBeenCalledWith({
      endpointId: "jobs.list",
      query: { status: "COMPLETED" },
    });
    expect(result).toEqual([{ jobId: "job-123" }]);
  });
});
