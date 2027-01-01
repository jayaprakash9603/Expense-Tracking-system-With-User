import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useJobPolling } from "./useJobPolling";
import { jobApi } from "@/infrastructure/api/jobApi";

vi.mock("@/infrastructure/api/jobApi", () => ({
  jobApi: {
    get: vi.fn(),
  },
}));

describe("useJobPolling", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("does not start automatically if no jobId", () => {
    const { result } = renderHook(() => useJobPolling(null));
    expect(result.current.status).toBe("IDLE");
    expect(jobApi.get).not.toHaveBeenCalled();
  });

  it("polls and handles successful completion", async () => {
    // We need to return a Promise that doesn't resolve immediately
    // to simulate network delay, otherwise the first poll finishes instantly
    jobApi.get
      .mockReturnValueOnce(Promise.resolve({ data: { status: "RUNNING" }, error: null }))
      .mockReturnValueOnce(Promise.resolve({ data: { status: "COMPLETED", id: "123" }, error: null }));

    const onSuccess = vi.fn();
    const { result } = renderHook(() => useJobPolling("123", { interval: 1000, onSuccess }));

    // First call happens immediately inside useEffect due to autoStart
    expect(result.current.status).toBe("POLLING");

    // Wait for the first promise to resolve
    await act(async () => {
      await vi.runAllTimersAsync();
    });

    expect(result.current.data?.status).toBe("COMPLETED");
    expect(result.current.status).toBe("COMPLETED");
    expect(onSuccess).toHaveBeenCalledWith({ status: "COMPLETED", id: "123" });
  });

  it("handles terminal FAILED state", async () => {
    jobApi.get.mockReturnValueOnce(Promise.resolve({ data: { status: "FAILED" }, error: null }));

    const onError = vi.fn();
    const { result } = renderHook(() => useJobPolling("124", { onError })); // Different id to not clash

    await act(async () => {
      await vi.runAllTimersAsync();
    });

    expect(result.current.status).toBe("FAILED");
    expect(onError).toHaveBeenCalledWith(expect.any(Error));
  });

  it("stops polling on max retries", async () => {
    jobApi.get.mockReturnValue(Promise.resolve({ data: { status: "RUNNING" }, error: null }));

    const onError = vi.fn();
    const { result } = renderHook(() => useJobPolling("125", { interval: 1000, maxRetries: 2, onError }));

    // Let all timers and microtasks drain
    await act(async () => {
      await vi.runAllTimersAsync();
    });

    expect(result.current.status).toBe("FAILED");
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: "Max retries reached" }));
  });

  it("cleans up (stops polling) on unmount", async () => {
    jobApi.get.mockResolvedValue({ data: { status: "RUNNING" }, error: null });
    
    const { result, unmount } = renderHook(() => useJobPolling("123"));

    await act(async () => await Promise.resolve());
    expect(result.current.status).toBe("POLLING");

    unmount();
    
    // Timer should be cleared so this won't trigger another fetch
    await act(async () => {
      vi.advanceTimersByTime(10000);
    });

    // It was 1 immediate call, should not be any more
    expect(jobApi.get).toHaveBeenCalledTimes(1);
  });
});
