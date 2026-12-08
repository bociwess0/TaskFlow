import type { UtilizationThresholds } from "@/types/resource";
import type { User } from "@/types/user";

/** The signed-in user's profile (GET /settings/profile). */
export interface Profile extends Pick<User, "id" | "name" | "email" | "jobTitle" | "avatarUrl"> {
  /** Empty string when there is no bio. */
  bio: string;
}

/** Body of PATCH /settings/profile; the e-mail is changed in Account. */
export interface UpdateProfileInput {
  name: string;
  jobTitle: string;
  bio: string;
  /** Photo as a data URL (JPG, PNG or WebP); null removes it, so initials are shown. */
  avatarUrl: string | null;
}

/** Body of PATCH /settings/account/email. */
export interface ChangeEmailInput {
  newEmail: string;
  /** Confirms that the signed-in person owns the account. */
  currentPassword: string;
}

export type NotificationEvent =
  "TASK_ASSIGNED" | "TASK_COMMENT" | "DEADLINE_UPCOMING" | "OVERALLOCATION" | "WEEKLY_SUMMARY";

/** Whether the user gets one kind of notification in the app and by e-mail. */
export interface NotificationPreference {
  event: NotificationEvent;
  inApp: boolean;
  email: boolean;
}

/**
 * GET and PUT /settings/notifications: one preference per event available to the user's role,
 * in the order of NOTIFICATION_EVENTS.
 */
export type NotificationPreferences = NotificationPreference[];

/** Body of PATCH /settings/security/password. */
export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

/** Organization settings, admin only (GET and PUT /settings/organization). */
export interface OrganizationSettings {
  /** Boundaries of the utilization statuses (Available, Active, Overallocated). */
  thresholds: UtilizationThresholds;
  /** Whether people can create an account themselves, without an invitation. */
  allowRegistration: boolean;
}
