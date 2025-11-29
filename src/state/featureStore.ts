import { create } from "zustand";

interface FeatureState {
  plan: "free" | "premium";
  flags: Record<string, boolean>;
  setPlan: (plan: FeatureState["plan"]) => void;
  setFlags: (flags: Record<string, boolean>) => void;
}

export const useFeatureStore = create<FeatureState>((set) => ({
  plan: "free",
  flags: {},
  setPlan: (plan) => set({ plan }),
  setFlags: (flags) => set({ flags }),
}));
