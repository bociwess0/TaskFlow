"use client";

import { CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMarkAllNotificationsRead } from "@/features/notifications/hooks/use-mark-notifications-read";
import { useUnreadNotificationCount } from "@/hooks/use-unread-notification-count";

/** Marks every notification as read; disabled when there is nothing unread. */
export function MarkAllReadButton() {
  const { data: unreadCount = 0 } = useUnreadNotificationCount();
  const markAll = useMarkAllNotificationsRead();

  return (
    <Button
      variant="outline"
      onClick={() => markAll.mutate()}
      disabled={unreadCount === 0 || markAll.isPending}
    >
      <CheckCheck data-icon="inline-start" />
      Mark all as read
    </Button>
  );
}
