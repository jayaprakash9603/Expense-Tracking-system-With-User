import { describe, it, expect, vi } from "vitest";
import { createAxiosHttpAdapter } from "../adapters/axiosHttpAdapter";

// Mock axios so we can test the adapter logic
vi.mock("axios", () => {
  const instance = {
    request: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
    defaults: {},
  };
  return {
    default: {
      create: () => instance,
      isCancel: () => false,
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    },
  };
});

import axios from "axios";

describe("axiosHttpAdapter", () => {
  it("passes idempotencyKey as an HTTP header", async () => {
    const mockInstance = axios.create();
    mockInstance.request.mockResolvedValue({
      status: 200,
      headers: {},
      data: { hello: "world" },
    });

    const adapter = createAxiosHttpAdapter();
    
    await adapter.request({
      path: "/test",
      method: "POST",
      idempotencyKey: "test-idem-key",
    });

    expect(mockInstance.request).toHaveBeenCalledWith(expect.objectContaining({
      headers: expect.objectContaining({
        "Idempotency-Key": "test-idem-key",
      }),
    }));
  });

  it("unwraps standard { success, data } envelope", async () => {
    const mockInstance = axios.create();
    mockInstance.request.mockResolvedValue({
      status: 200,
      headers: {},
      data: { success: true, data: { unwrapped: true } },
    });

    const adapter = createAxiosHttpAdapter();
    
    const response = await adapter.request({
      path: "/test",
    });

    expect(response.data).toEqual({ unwrapped: true });
    expect(response.raw).toEqual({ success: true, data: { unwrapped: true } });
  });

  it("does not unwrap if not a standard envelope", async () => {
    const mockInstance = axios.create();
    mockInstance.request.mockResolvedValue({
      status: 200,
      headers: {},
      data: { someOtherField: true, data: { nested: true } },
    });

    const adapter = createAxiosHttpAdapter();
    
    const response = await adapter.request({
      path: "/test",
    });

    expect(response.data).toEqual({ someOtherField: true, data: { nested: true } });
  });
});
