import { CurrentUserPlanResponse, CurrentUserResponse } from "@/types/user";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  currentUser: CurrentUserResponse | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isPaidPlan: boolean;
  login: (user: CurrentUserResponse, token: string) => void;
  logout: () => void;
  setUser: (user: CurrentUserResponse) => void;
  setAccessToken: (accessToken: string | null) => void;
  setLoading: (loading: boolean) => void;
  updateUserPlan: (plan: CurrentUserPlanResponse) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      accessToken: null,
      isPaidPlan: true,
      isAuthenticated: false,
      isLoading: false,

      login: (user: CurrentUserResponse, token: string) =>
        set({
          currentUser: user,
          accessToken: token,
          isPaidPlan: user?.plan?.plan_price ? user.plan.plan_price > 0 : false,
          isAuthenticated: true,
          isLoading: false,
        }),

      logout: () =>
        set({
          currentUser: null,
          accessToken: null,
          isAuthenticated: false,
          isLoading: false,
          isPaidPlan: false,
        }),

      setUser: (user: CurrentUserResponse) =>
        set({
          currentUser: user,
          isPaidPlan: user?.plan?.plan_price ? user.plan.plan_price > 0 : false,
        }),

      updateUserPlan: (plan: CurrentUserPlanResponse) => {
        const current = get().currentUser;
        if (current) {
          set({
            currentUser: { ...current, plan },
            isPaidPlan: plan.plan_price ? plan.plan_price > 0 : false,
          });
        }
      },

      setAccessToken: (accessToken: string | null) =>
        set({ accessToken: accessToken }),

      setLoading: (loading: boolean) => set({ isLoading: loading }),
    }),
    {
      name: "gymtrainer-auth",
      partialize: (state) => ({
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
        isPaidPlan: state.isPaidPlan,
      }),
    },
  ),
);
