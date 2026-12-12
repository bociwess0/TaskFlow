import type { UserSummary } from "@/types/user";

/** What a notification is about (spec, "Notifikacije"). OVERALLOCATION goes to admins and PMs. */
export type NotificationType =
  | "TASK_ASSIGNED"
  | "TASK_UPDATED"
  | "COMMENT_ADDED"
  | "DEADLINE_SOON"
  | "PROJECT_ACTIVITY"
  | "OVERALLOCATION";

/** A notification of the signed-in user (Notification in the database). */
export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  /** Who did it; null for notifications from the system (deadlines, overallocation). */
  actor: UserSummary | null;
  /** App path the notification opens, e.g. a task on its board or Resources. */
  link: string;
  /** ISO timestamp (date and time). */
  createdAt: string;
  /** ISO timestamp; null while unread. */
  readAt: string | null;
}

export type NotificationFilter = "all" | "unread";

/** Query parameters of GET /notifications. */
export interface NotificationListParams {
  filter: NotificationFilter;
}
