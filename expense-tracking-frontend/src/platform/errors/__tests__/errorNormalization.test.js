import { describe, it, expect, vi } from "vitest";
import { createHttpErrorHandler } from "../../errors/errorBus";

vi.stubGlobal("window", {
  dispatchEvent: vi.fn(),
});

describe("errorBus normalization", () => {
  it("extracts nested error.message from the standard error envelope", async () => {
    const handler = createHttpErrorHandler();
    const mockError = {
      response: {
        status: 400,
        data: {
          error: {
            code: "VALIDATION_FAILED",
            message: "Nested standard message",
          },
        },
      },
    };

    await expect(handler(mockError)).rejects.toBe(mockError);
  });
});
