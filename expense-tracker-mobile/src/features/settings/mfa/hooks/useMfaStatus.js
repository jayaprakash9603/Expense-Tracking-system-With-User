import { useCallback, useEffect, useState } from "react";
import { safeApiCall } from "@/shared/utils/network/safeApiCall";
import { fetchMfaStatus } from "../services/mfaService";

export function useMfaStatus() {
  const [status, setStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const refresh = useCallback(async () => {
    setIsLoading(true);
    const { data, error } = await safeApiCall(fetchMfaStatus);
    if (error) {
      setLoadError(error.message);
    } else {
      setStatus(data);
      setLoadError("");
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { status, isLoading, loadError, refresh };
}

export default useMfaStatus;
