"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { notificationKeys } from "@/hooks/use-unread-notification-count";
import { getNotifications } from "@/services/notification-service";
import type { NotificationFilter } from "@/types/notification";

export function useNotifications(filter: NotificationFilter) {
  return useQuery({
    queryKey: notificationKeys.list(filter),
    queryFn: () => getNotifications({ filter }),
    // Keep the current list on screen while the other tab loads.
    placeholderData: keepPreviousData,
  });
}
