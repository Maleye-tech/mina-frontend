import { useEffect } from "react";
import { create } from "zustand";

type PrivacyState = {
  sources: Record<string, boolean>;
  setSource: (source: string, active: boolean) => void;
};

export const usePrivacyStore = create<PrivacyState>()((set) => ({
  sources: {},
  setSource: (source, active) =>
    set((state) => {
      if (!!state.sources[source] === active) return state;
      const sources = { ...state.sources, [source]: active };
      if (!active) delete sources[source];
      return { sources };
    }),
}));

export function usePrivacySource(source: string, active: boolean): void {
  const setSource = usePrivacyStore((s) => s.setSource);

  useEffect(() => {
    setSource(source, active);
  }, [source, active, setSource]);

  useEffect(() => {
    return () => setSource(source, false);
  }, [source, setSource]);
}

export function useHasPrivacySource(): boolean {
  return usePrivacyStore((s) => Object.keys(s.sources).length > 0);
}
