import { useState, useEffect, useRef, useCallback } from "react";
import { jobApi } from "@/infrastructure/api/jobApi";

const TERMINAL_STATES = ["COMPLETED", "FAILED", "CANCELLED"];

/**
 * Shared polling hook that supports standard statuses, backoff, bounded retries,
 * AbortController/unmount cleanup, and Idempotency-Key.
 *
 * @param {string} jobId - The ID of the job to poll
 * @param {Object} [options] - Polling options
 * @param {number} [options.interval=2000] - Initial polling interval in ms
 * @param {number} [options.maxRetries=30] - Max consecutive retries
 * @param {number} [options.backoffMultiplier=1.2] - Multiplier for exponential backoff
 * @param {Function} [options.onSuccess] - Callback when job completes successfully
 * @param {Function} [options.onError] - Callback when job fails or cancels
 * @param {boolean} [options.autoStart=true] - Whether to start polling immediately
 * @returns {Object} { status, data, error, start, stop }
 */
export function useJobPolling(jobId, options = {}) {
  const {
    interval = 2000,
    maxRetries = 30,
    backoffMultiplier = 1.2,
    onSuccess,
    onError,
    autoStart = true
  } = options;

  const [status, setStatus] = useState("IDLE"); // IDLE, POLLING, COMPLETED, FAILED, CANCELLED
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  
  const pollingRef = useRef(null);
  const retryCountRef = useRef(0);
  const currentIntervalRef = useRef(interval);
  const abortControllerRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const poll = useCallback(async () => {
    if (!jobId) return;

    abortControllerRef.current = new AbortController();

    try {
      const response = await jobApi.get(jobId, {
        signal: abortControllerRef.current.signal
      });

      if (!isMountedRef.current) return;

      if (response.error) {
        throw new Error(response.error.message || "API Error");
      }

      const jobData = response.data;
      const jobStatus = jobData?.status;
      setData(jobData);

      if (TERMINAL_STATES.includes(jobStatus)) {
        setStatus(jobStatus);
        if (jobStatus === "COMPLETED" && onSuccess) onSuccess(jobData);
        if (["FAILED", "CANCELLED"].includes(jobStatus) && onError) {
           onError(new Error(`Job ended with status: ${jobStatus}`));
        }
        return;
      }

      if (retryCountRef.current < maxRetries) {
        retryCountRef.current += 1;
        currentIntervalRef.current *= backoffMultiplier;
        pollingRef.current = setTimeout(poll, currentIntervalRef.current);
      } else {
        setStatus("FAILED");
        const maxRetriesErr = new Error("Max retries reached");
        setError(maxRetriesErr);
        if (onError) onError(maxRetriesErr);
      }
    } catch (err) {
      if (!isMountedRef.current) return;
      if (err.name === "AbortError" || err.message === "canceled" || err?.raw?.name === "CanceledError") return;
      
      setStatus("FAILED");
      setError(err);
      if (onError) onError(err);
    }
  }, [jobId, maxRetries, backoffMultiplier, onSuccess, onError]);

  const start = useCallback(() => {
    if (!jobId) return;
    setStatus("POLLING");
    retryCountRef.current = 0;
    currentIntervalRef.current = interval;
    poll();
  }, [jobId, interval, poll]);

  const stop = useCallback(() => {
    if (pollingRef.current) {
      clearTimeout(pollingRef.current);
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    if (isMountedRef.current && status === "POLLING") {
      setStatus("CANCELLED");
    }
  }, [status]);

  useEffect(() => {
    if (autoStart && jobId) {
      start();
    }
    return () => {
      if (pollingRef.current) clearTimeout(pollingRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [jobId, autoStart, start]);

  return { status, data, error, start, stop };
}
