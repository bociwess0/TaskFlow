import { ApiError } from "@/services/api-error";
import { getMockCurrentUser } from "@/services/auth-service";
import { mockNotifications, type NotificationRecord } from "@/services/mock/notifications";
import { mockError, mockResponse } from "@/services/mock-response";
import type { Notification, NotificationListParams } from "@/types/notification";

/** Notifications on the "server"; reading them changes this list. */
let notifications: NotificationRecord[] = [...mockNotifications];

/** Without the owner's id, as the API returns it. */
function toNotification(record: NotificationRecord): Notification {
  const { id, type, title, message, actor, link, createdAt, readAt } = record;
  return { id, type, title, message, actor, link, createdAt, readAt };
}

/**
 * The signed-in user's notifications, newest first (GET /notifications?filter=all|unread).
 * In-app notification settings don't filter this list yet; the API will create only the
 * notifications a user has turned on.
 */
export function getNotifications({ filter }: NotificationListParams): Promise<Notification[]> {
  const userId = getMockCurrentUser().id;
  const result = notifications
    .filter((item) => item.userId === userId && (filter === "all" || item.readAt === null))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(toNotification);

  return mockResponse(result);
}

/** Number of the signed-in user's unread notifications (GET /notifications/unread-count). */
export function getUnreadNotificationCount(): Promise<number> {
  const userId = getMockCurrentUser().id;
  return mockResponse(
    notifications.filter((item) => item.userId === userId && item.readAt === null).length,
  );
}

/**
 * Marks one notification as read (PATCH /notifications/:id/read); already read ones keep their
 * time. Like the API: 404 for an unknown notification or one of another user.
 */
export function markNotificationRead(id: string): Promise<Notification> {
  const userId = getMockCurrentUser().id;
  const notification = notifications.find((item) => item.id === id && item.userId === userId);
  if (!notification) {
    return mockError(new ApiError(404, `Notification ${id} not found`));
  }

  const updated: NotificationRecord = {
    ...notification,
    readAt: notification.readAt ?? new Date().toISOString(),
  };
  notifications = notifications.map((item) => (item.id === id ? updated : item));
  return mockResponse(toNotification(updated));
}

/** Marks all of the signed-in user's notifications as read (POST /notifications/read-all). */
export function markAllNotificationsRead(): Promise<void> {
  const userId = getMockCurrentUser().id;
  const now = new Date().toISOString();
  notifications = notifications.map((item) =>
    item.userId === userId && item.readAt === null ? { ...item, readAt: now } : item,
  );
  return mockResponse(undefined);
}
