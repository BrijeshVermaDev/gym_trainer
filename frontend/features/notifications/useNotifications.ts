import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Notification } from "@/types";
import { toast } from "sonner";

export function useGetNotifications(unreadOnly = false) {
  return useQuery<Notification[]>({
    queryKey: ["notifications", unreadOnly],
    queryFn: async () => {
      return [];
    },
    enabled: true,
    staleTime: 15_000,
  });
}

export function useGetUnreadCount() {
  return useQuery<number>({
    queryKey: ["notificationsUnreadCount"],
    queryFn: async () => {
      return 0;
    },
    enabled: true,
    staleTime: 15_000,
    refetchInterval: 30_000,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      return;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notificationsUnreadCount"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to mark notification as read");
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      return;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notificationsUnreadCount"] });
      toast.success("All notifications marked as read");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to mark all notifications as read");
    },
  });
}
