"use client";

import { useQuery } from "@tanstack/react-query";
import { getUnreadNotificationCount } from "@/services/notification-service";
import type { NotificationFilter } from "@/types/notification";

/** Query keys of notifications; invalidating `all` refreshes the list and both badges. */
export const notificationKeys = {
  all: ["notifications"] as const,
  list: (filter: NotificationFilter) => [...notificationKeys.all, "list", filter] as const,
  unreadCount: () => [...notificationKeys.all, "unread-count"] as const,
};

/** Unread count for the header bell and the sidebar badge. */
export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: getUnreadNotificationCount,
  });
}
