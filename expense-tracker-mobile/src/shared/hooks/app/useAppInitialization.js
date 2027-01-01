import { useEffect, useState, useRef } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { updateAuthHeader } from "@/config/api";
import { ensureProfileLoaded } from "@/redux/auth/auth.actions";
import { ensureUserSettingsLoaded } from "@/redux/userSettings/userSettings.actions";

export const useAppInitialization = (jwt) => {
  const [loading, setLoading] = useState(() => Boolean(jwt));
  const firstHydrationRef = useRef(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);

  useEffect(() => {
    navigateRef.current = navigate;
  }, [navigate]);

  useEffect(() => {
    if (!jwt) {
      firstHydrationRef.current = true;
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    setLoading(true);
    updateAuthHeader();

    const pathAtStart =
      typeof window !== "undefined" ? window.location.pathname : "/";

    const run = async () => {
      try {
        await Promise.all([dispatch(ensureProfileLoaded()), dispatch(ensureUserSettingsLoaded())]);
        if (cancelled) return;
        const isAuthRoute =
          pathAtStart === "/" ||
          pathAtStart.startsWith("/login") ||
          pathAtStart.startsWith("/register");
        if (firstHydrationRef.current && isAuthRoute) {
          navigateRef.current("/dashboard");
        }
        firstHydrationRef.current = false;
      } catch {
        firstHydrationRef.current = false;
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [jwt, dispatch]);

  return { loading };
};

export default useAppInitialization;
