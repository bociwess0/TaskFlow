"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { settingsKeys } from "@/features/settings/hooks/use-profile";
import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from "@/services/settings-service";
import type { NotificationPreferences } from "@/types/settings";

export function useNotificationPreferences() {
  return useQuery({
    queryKey: settingsKeys.notifications(),
    queryFn: getNotificationPreferences,
  });
}

export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (preferences: NotificationPreferences) =>
      updateNotificationPreferences(preferences),
    onSuccess: () => {
      toast.success("Notification settings saved");
      return queryClient.invalidateQueries({ queryKey: settingsKeys.notifications() });
    },
    onError: (error) => {
      toast.error("Could not save notification settings.", { description: error.message });
    },
  });
}
