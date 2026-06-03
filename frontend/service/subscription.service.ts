import { apiRequest } from "@/lib/api";
import { SubscribePayload, SubscribeResponse } from "@/types/subscription";
import { CurrentUserPlanResponse } from "@/types/user";

export const SubscriptionService = {
  subscribe: (payload: SubscribePayload) =>
    apiRequest<SubscribeResponse>("/subscription/subscribe", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  cancel: (payload: { user_id: string }) =>
    apiRequest<SubscribeResponse>("/subscription/cancel", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getUserSubscription: () =>
    apiRequest<CurrentUserPlanResponse>("/subscription/user-subscription", {
      method: "GET",
    }),
};
