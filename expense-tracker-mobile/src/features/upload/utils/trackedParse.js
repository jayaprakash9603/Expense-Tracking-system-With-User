import { normalizeProgress } from "@/features/upload/hooks/upload/useBulkSaveJob";

const MAX_POLL_ATTEMPTS = 1200;
const MAX_CONSECUTIVE_FAILURES = 5;

const wait = (ms) =>
  new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });

/**
 * Runs a server-side parse job: starts it, reports its percent through `onProgress`
 * while it runs, then fetches the parsed rows once it completes.
 * Resolves to the safeApiCall shape `{ data, error }`.
 */
export async function runTrackedParse({
  startJob,
  pollProgress,
  fetchResult,
  onProgress,
  pollIntervalMs = 400,
}) {
  onProgress?.(0);
  const started = await startJob();
  const jobId = started.data?.jobId;
  if (started.error || !jobId) {
    return { data: null, error: started.error ?? { message: "" } };
  }

  let consecutiveFailures = 0;
  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt += 1) {
    await wait(pollIntervalMs);

    const polled = await pollProgress(jobId);
    if (polled.error) {
      consecutiveFailures += 1;
      if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
        return { data: null, error: polled.error };
      }
      continue;
    }

    consecutiveFailures = 0;
    const progress = normalizeProgress(polled.data);
    onProgress?.(progress.percent);

    if (progress.status === "FAILED") {
      return { data: null, error: { message: progress.message } };
    }
    if (progress.status === "COMPLETED") {
      onProgress?.(100);
      return fetchResult(jobId);
    }
  }

  return { data: null, error: { message: "" } };
}
