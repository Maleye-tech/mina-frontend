import { request } from "../lib/api";

export type FeatureFlags = {
  anatomy_3d: boolean;
  mental_tests: boolean;
};

type FeaturesPayload = {
  anatomy_3d?: boolean;
  mental_tests?: boolean;
};

type FeaturesResponse = {
  data?: { features?: FeaturesPayload };
  features?: FeaturesPayload;
};

export const DEFAULT_FEATURES: FeatureFlags = {
  anatomy_3d: true,
  mental_tests: true,
};

export const configService = {
  async getFeatures(): Promise<FeatureFlags> {
    const res = await request<FeaturesResponse>("/config/features");
    const raw = res.data?.features ?? res.features ?? {};
    return {
      anatomy_3d: raw.anatomy_3d !== false,
      mental_tests: raw.mental_tests !== false,
    };
  },
};
