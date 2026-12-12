import { addDays, toIsoDate } from "@/lib/dates";
import type { Notification, NotificationType } from "@/types/notification";
import type { StatusTone } from "@/types/status";

/** Icon color of each notification type. */
export const NOTIFICATION_TYPE_TONE: Record<NotificationType, StatusTone> = {
  TASK_ASSIGNED: "info",
  TASK_UPDATED: "neutral",
  COMMENT_ADDED: "highlight",
  DEADLINE_SOON: "warning",
  PROJECT_ACTIVITY: "success",
  OVERALLOCATION: "danger",
};

/** Name of each type for screen readers next to the icon. */
export const NOTIFICATION_TYPE_LABEL: Record<NotificationType, string> = {
  TASK_ASSIGNED: "Task assigned",
  TASK_UPDATED: "Task updated",
  COMMENT_ADDED: "New comment",
  DEADLINE_SOON: "Deadline",
  PROJECT_ACTIVITY: "Project activity",
  OVERALLOCATION: "Overallocation",
};

export type NotificationGroupKey = "today" | "yesterday" | "earlier";

export const NOTIFICATION_GROUP_LABEL: Record<NotificationGroupKey, string> = {
  today: "Today",
  yesterday: "Yesterday",
  earlier: "Earlier",
};

export interface NotificationGroup<T> {
  key: NotificationGroupKey;
  items: T[];
}

/** Today, Yesterday or Earlier by the local calendar date of the timestamp. */
export function getNotificationGroupKey(
  createdAt: string,
  now: Date = new Date(),
): NotificationGroupKey {
  const date = toIsoDate(new Date(createdAt));
  if (date === toIsoDate(now)) return "today";
  if (date === toIsoDate(addDays(now, -1))) return "yesterday";
  return "earlier";
}

/** Groups notifications (already newest first) into Today, Yesterday and Earlier; no empty groups. */
export function groupNotificationsByDay<T extends Pick<Notification, "createdAt">>(
  notifications: T[],
  now: Date = new Date(),
): NotificationGroup<T>[] {
  const keys: NotificationGroupKey[] = ["today", "yesterday", "earlier"];
  return keys
    .map((key) => ({
      key,
      items: notifications.filter((item) => getNotificationGroupKey(item.createdAt, now) === key),
    }))
    .filter((group) => group.items.length > 0);
}
