import { create } from "zustand";
import { configService, DEFAULT_FEATURES, type FeatureFlags } from "../services/configService";

type FeaturesState = {
  features: FeatureFlags;
  loaded: boolean;
  loading: boolean;
  error: string;
  load: () => Promise<void>;
  reset: () => void;
};

export const useFeaturesStore = create<FeaturesState>((set, get) => ({
  features: DEFAULT_FEATURES,
  loaded: false,
  loading: false,
  error: "",

  load: async () => {
    if (get().loading) return;
    set({ loading: true, error: "" });
    try {
      const features = await configService.getFeatures();
      set({ features, loaded: true, loading: false });
    } catch (e) {
      set({
        features: DEFAULT_FEATURES,
        loaded: true,
        loading: false,
        error: (e as Error).message,
      });
    }
  },

  reset: () =>
    set({ features: DEFAULT_FEATURES, loaded: false, loading: false, error: "" }),
}));
