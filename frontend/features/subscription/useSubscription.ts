import { SubscriptionService } from "@/service/subscription.service";
import { useAuthStore } from "@/stores/authStore";
import { SubscribePayload, SubscribeResponse } from "@/types/subscription";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";

export function useGetUserSubscription() {
  const { currentUser, updateUserPlan } = useAuthStore();

  const query = useQuery({
    queryKey: ["userSubscription", currentUser?.user_id],
    queryFn: SubscriptionService.getUserSubscription,
    enabled: !!currentUser?.user_id,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (query.data) {
      updateUserPlan(query.data);
    }
  }, [query.data, updateUserPlan]);

  return query;
}

export function useUpgradeSubscription() {
  const queryClient = useQueryClient();
  const { currentUser } = useAuthStore();
  return useMutation({
    mutationFn: (payload: SubscribePayload) => {
      return SubscriptionService.subscribe(payload);
    },
    onSuccess: (sub: SubscribeResponse) => {
      const url = sub.url;
      queryClient.invalidateQueries({
        queryKey: ["userSubscription", currentUser?.user_id],
      });
      window.location.href = url;
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to subscribe. Please try again.");
    },
  });
}

export function useCancelSubscription() {
  const queryClient = useQueryClient();
  const { currentUser } = useAuthStore();
  return useMutation({
    mutationFn: async () => {
      return SubscriptionService.cancel({
        user_id: currentUser?.user_id ?? "",
      });
    },
    onSuccess: (sub: SubscribeResponse) => {
      const url = sub.url;
      queryClient.invalidateQueries({
        queryKey: ["userSubscription", currentUser?.user_id],
      });
      window.location.href = url;
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to cancel plan. Please try again.");
    },
  });
}
