import type { FeatureFlags } from "@/types";
import { SubscriptionStatus } from "@/types/plan";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SubscriptionState {
  plan: string;
  status: SubscriptionStatus;
  expiryDate: number | null;
  featureFlags: FeatureFlags;
  setSubscription: (
    plan: string,
    status: SubscriptionStatus,
    expiryDate: number | null,
  ) => void;
  checkFeatureAccess: (feature: keyof FeatureFlags) => boolean;
  upgradeToPro: () => void;
  downgradeToFree: () => void;
}

const FREE_FLAGS: FeatureFlags = {
  canUseTrainer: false,
  canUseChat: false,
  canUseVoice: false,
};

const PRO_FLAGS: FeatureFlags = {
  canUseTrainer: true,
  canUseChat: true,
  canUseVoice: true,
};

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      plan: "FREE",
      status: SubscriptionStatus.ACTIVE,
      expiryDate: null,
      featureFlags: FREE_FLAGS,

      setSubscription: (plan, status, expiryDate) =>
        set({
          plan,
          status,
          expiryDate,
          featureFlags: plan === "PRO" ? PRO_FLAGS : FREE_FLAGS,
        }),

      checkFeatureAccess: (feature) => get().featureFlags[feature],

      upgradeToPro: () =>
        set({
          plan: "PRO",
          status: SubscriptionStatus.ACTIVE,
          expiryDate: Date.now() + 30 * 24 * 60 * 60 * 1000,
          featureFlags: PRO_FLAGS,
        }),

      downgradeToFree: () =>
        set({
          plan: "FREE",
          status: SubscriptionStatus.ACTIVE,
          expiryDate: null,
          featureFlags: FREE_FLAGS,
        }),
    }),
    { name: "gymtrainer-subscription" },
  ),
);
