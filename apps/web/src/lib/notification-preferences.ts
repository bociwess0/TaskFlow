import type { NotificationEvent, NotificationPreference } from "@/types/settings";
import type { Role } from "@/types/user";

/** Events a user can be notified about, in the order Notification settings lists them. */
export const NOTIFICATION_EVENTS: NotificationEvent[] = [
  "TASK_ASSIGNED",
  "TASK_COMMENT",
  "DEADLINE_UPCOMING",
  "OVERALLOCATION",
  "WEEKLY_SUMMARY",
];

export const NOTIFICATION_EVENT_LABEL: Record<NotificationEvent, string> = {
  TASK_ASSIGNED: "Task assigned to me",
  TASK_COMMENT: "Comments on my tasks",
  DEADLINE_UPCOMING: "Upcoming deadlines",
  OVERALLOCATION: "Overallocation alerts",
  WEEKLY_SUMMARY: "Weekly summary",
};

export const NOTIFICATION_EVENT_DESCRIPTION: Record<NotificationEvent, string> = {
  TASK_ASSIGNED: "Someone assigns a task to you.",
  TASK_COMMENT: "Someone comments on a task assigned to you.",
  DEADLINE_UPCOMING: "A task of yours is due soon.",
  OVERALLOCATION: "A member of your projects becomes overallocated.",
  WEEKLY_SUMMARY: "Your hours and tasks of the past week.",
};

/** Overallocation alerts go to admins and project managers only (spec, "Notifikacije"). */
export function getAvailableNotificationEvents(role: Role): NotificationEvent[] {
  return NOTIFICATION_EVENTS.filter(
    (event) => event !== "OVERALLOCATION" || role !== "TEAM_MEMBER",
  );
}

/** Every event on in both channels; what a new user starts with. */
export function getDefaultNotificationPreferences(role: Role): NotificationPreference[] {
  return getAvailableNotificationEvents(role).map((event) => ({
    event,
    inApp: true,
    email: true,
  }));
}

/** Preferences may only list events available to the role, each at most once. */
export function checkNotificationPreferences(preferences: NotificationPreference[], role: Role) {
  const available = getAvailableNotificationEvents(role);
  const events = preferences.map((preference) => preference.event);
  if (events.some((event) => !available.includes(event))) {
    return "Overallocation alerts are only for admins and project managers.";
  }
  if (new Set(events).size !== events.length) {
    return "Each event can be listed only once.";
  }
  return null;
}
