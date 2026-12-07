import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "../lib/api";

type PollingStatus = "loading" | "refreshing" | "success" | "error";

type PollingState<T> = {
  data: T | null;
  error: string | null;
  status: PollingStatus;
  lastUpdated: Date | null;
};

export type PollingResource<T> = PollingState<T> & {
  refresh: () => Promise<void>;
  isInitialLoading: boolean;
  isRefreshing: boolean;
};

type Options = {
  /** Intervalle d'actualisation automatique, en millisecondes. `0` désactive le minuteur. */
  intervalMs?: number;
  enabled?: boolean;
  /** Change de valeur pour forcer un rechargement immédiat (ex. filtre de période). */
  refreshKey?: string | number;
};

const DEFAULT_INTERVAL = 90_000;

export function usePollingResource<T>(
  loader: () => Promise<T>,
  { intervalMs = DEFAULT_INTERVAL, enabled = true, refreshKey }: Options = {},
): PollingResource<T> {
  const [state, setState] = useState<PollingState<T>>({
    data: null,
    error: null,
    status: "loading",
    lastUpdated: null,
  });

  const loaderRef = useRef(loader);
  const dataRef = useRef<T | null>(null);
  const requestRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    loaderRef.current = loader;
  }, [loader]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    const requestId = ++requestRef.current;
    setState((previous) => ({
      ...previous,
      status: dataRef.current === null ? "loading" : "refreshing",
      error: null,
    }));

    try {
      const value = await loaderRef.current();
      if (!mountedRef.current || requestId !== requestRef.current) return;
      dataRef.current = value;
      setState({ data: value, error: null, status: "success", lastUpdated: new Date() });
    } catch (error) {
      if (!mountedRef.current || requestId !== requestRef.current) return;
      setState((previous) => ({
        ...previous,
        status: previous.data === null ? "error" : "success",
        error: errorMessage(error),
      }));
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    void refresh();

    const onFocus = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void refresh();
    };

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);

    const timer =
      intervalMs > 0
        ? window.setInterval(() => {
            if (document.visibilityState === "visible" && navigator.onLine) void refresh();
          }, intervalMs)
        : null;

    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (timer !== null) window.clearInterval(timer);
    };
  }, [enabled, intervalMs, refresh, refreshKey]);

  return {
    ...state,
    refresh,
    isInitialLoading: state.status === "loading" && state.data === null,
    isRefreshing: state.status === "refreshing",
  };
}
