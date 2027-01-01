import { useCallback, useEffect, useRef, useState } from "react";

const MAX_POLL_ATTEMPTS = 1200;
const MAX_CONSECUTIVE_FAILURES = 5;
const IDLE_PROGRESS = { status: "IDLE", percent: 0, processed: 0, total: 0, message: "", saved: 0, skipped: 0 };

const wait = (ms) =>
  new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });

// Accepts the same alias fields the web poller reads (percent/percentage, processed/completed, ...).
export function normalizeProgress(payload = {}) {
  const rawPercent = Number(payload.percent ?? payload.percentage ?? 0);
  return {
    status: String(payload.status ?? payload.state ?? "RUNNING").toUpperCase(),
    percent: Number.isFinite(rawPercent) ? Math.min(100, Math.max(0, rawPercent)) : 0,
    processed: Number(payload.processed ?? payload.completed ?? 0) || 0,
    total: Number(payload.total ?? payload.count ?? 0) || 0,
    message: payload.message ?? "",
    saved: Number(payload.saved ?? 0) || 0,
    skipped: Number(payload.skipped ?? 0) || 0,
  };
}

/**
 * Starts a tracked bulk-save job and polls its progress until it finishes.
 * `startJob` must resolve to `{ data: { jobId }, error }` and `pollProgress(jobId)`
 * to `{ data, error }`, matching the safeApiCall contract.
 */
export function useBulkSaveJob({ pollIntervalMs = 750 } = {}) {
  const [progress, setProgress] = useState(IDLE_PROGRESS);
  const [isSaving, setSaving] = useState(false);
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const reset = useCallback(() => setProgress(IDLE_PROGRESS), []);

  const run = useCallback(
    async ({ startJob, pollProgress }) => {
      setSaving(true);
      setProgress({ ...IDLE_PROGRESS, status: "RUNNING" });

      const started = await startJob();
      const jobId = started.data?.jobId;
      if (started.error || !jobId) {
        const message = started.error?.message ?? "";
        setProgress({ ...IDLE_PROGRESS, status: "FAILED", message });
        setSaving(false);
        return { success: false, message };
      }

      let consecutiveFailures = 0;
      for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt += 1) {
        await wait(pollIntervalMs);
        if (!mountedRef.current) return { success: false, message: "" };

        const polled = await pollProgress(jobId);
        if (polled.error) {
          consecutiveFailures += 1;
          if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
            const message = polled.error.message ?? "";
            setProgress({ ...IDLE_PROGRESS, status: "FAILED", message });
            setSaving(false);
            return { success: false, message };
          }
          continue;
        }

        consecutiveFailures = 0;
        const next = normalizeProgress(polled.data);
        setProgress(next);
        if (next.status === "COMPLETED" || next.status === "FAILED") {
          setSaving(false);
          return {
            success: next.status === "COMPLETED",
            message: next.message,
            saved: next.saved,
            skipped: next.skipped,
          };
        }
      }

      setSaving(false);
      return { success: false, message: "" };
    },
    [pollIntervalMs],
  );

  return { progress, isSaving, run, reset };
}
