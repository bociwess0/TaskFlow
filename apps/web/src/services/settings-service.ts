import { checkNewEmail } from "@/lib/account-rules";
import {
  checkNotificationPreferences,
  getAvailableNotificationEvents,
  getDefaultNotificationPreferences,
} from "@/lib/notification-preferences";
import { checkNewPassword } from "@/lib/password-rules";
import { checkAvatarDataUrl, checkBio, checkJobTitle, checkName } from "@/lib/profile-rules";
import { ApiError } from "@/services/api-error";
import { getMockCurrentUser } from "@/services/auth-service";
import { isPasswordCorrect, setPassword } from "@/services/mock/passwords";
import { saveStoredUser } from "@/services/mock/user-store";
import { mockError, mockResponse } from "@/services/mock-response";
import { isEmailTaken } from "@/services/team-service";
import type {
  ChangeEmailInput,
  ChangePasswordInput,
  NotificationPreference,
  NotificationPreferences,
  Profile,
  UpdateProfileInput,
} from "@/types/settings";
import type { User } from "@/types/user";

function toProfile(user: User): Profile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    jobTitle: user.jobTitle,
    avatarUrl: user.avatarUrl,
    bio: user.bio ?? "",
  };
}

/** The signed-in user's profile (GET /settings/profile). */
export function getProfile(): Promise<Profile> {
  return mockResponse(toProfile(getMockCurrentUser()));
}

/**
 * Changes the signed-in user's name, job title, bio and photo (PATCH /settings/profile).
 * Like the API: 400 when a rule from lib/profile-rules.ts is broken.
 */
export function updateProfile(input: UpdateProfileInput): Promise<Profile> {
  const error =
    checkName(input.name) ??
    checkJobTitle(input.jobTitle) ??
    checkBio(input.bio) ??
    (input.avatarUrl ? checkAvatarDataUrl(input.avatarUrl) : null);
  if (error) {
    return mockError(new ApiError(400, error));
  }

  const updated: User = {
    ...getMockCurrentUser(),
    name: input.name.trim(),
    jobTitle: input.jobTitle.trim(),
    bio: input.bio.trim(),
    avatarUrl: input.avatarUrl ?? undefined,
  };
  saveStoredUser(updated);
  return mockResponse(toProfile(updated));
}

/**
 * Changes the signed-in user's e-mail (PATCH /settings/account/email). Like the API: 400 for
 * a wrong current password or an invalid e-mail, 409 when another user already has the e-mail
 * (the same rule as inviting a member).
 */
export function changeEmail({ newEmail, currentPassword }: ChangeEmailInput): Promise<Profile> {
  const user = getMockCurrentUser();
  const emailError = checkNewEmail(newEmail, user.email);
  if (emailError) {
    return mockError(new ApiError(400, emailError));
  }
  if (!isPasswordCorrect(user.id, currentPassword)) {
    return mockError(new ApiError(400, "The password is incorrect."));
  }
  const email = newEmail.trim().toLowerCase();
  if (isEmailTaken(email, user.id)) {
    return mockError(new ApiError(409, "This email is already used by another account."));
  }

  const updated: User = { ...user, email };
  saveStoredUser(updated);
  return mockResponse(toProfile(updated));
}

/** Saved notification preferences by user id; users who never saved one get the defaults. */
const notificationPreferences = new Map<string, NotificationPreference[]>();

/**
 * The signed-in user's preferences for the events available to their role
 * (GET /settings/notifications).
 */
export function getNotificationPreferences(): Promise<NotificationPreferences> {
  const user = getMockCurrentUser();
  const saved = notificationPreferences.get(user.id) ?? [];
  // Start from the defaults, so a newly available event (e.g. after a role change) is listed.
  const preferences = getDefaultNotificationPreferences(user.role).map(
    (preference) => saved.find((item) => item.event === preference.event) ?? preference,
  );
  return mockResponse(preferences);
}

/**
 * Saves the signed-in user's notification preferences (PUT /settings/notifications).
 * Like the API: 400 for an event not available to the role (Overallocation alerts for a team
 * member) or an event listed twice.
 */
export function updateNotificationPreferences(
  preferences: NotificationPreferences,
): Promise<NotificationPreferences> {
  const user = getMockCurrentUser();
  const error = checkNotificationPreferences(preferences, user.role);
  if (error) {
    return mockError(new ApiError(400, error));
  }

  const available = getAvailableNotificationEvents(user.role);
  const ordered = available.flatMap((event) => preferences.filter((item) => item.event === event));
  notificationPreferences.set(user.id, ordered);
  return getNotificationPreferences();
}

/**
 * Changes the signed-in user's password (PATCH /settings/security/password). Like the API: 400
 * for a wrong current password or a new password that breaks a rule from lib/password-rules.ts.
 */
export function changePassword({
  currentPassword,
  newPassword,
}: ChangePasswordInput): Promise<void> {
  const user = getMockCurrentUser();
  if (!isPasswordCorrect(user.id, currentPassword)) {
    return mockError(new ApiError(400, "The current password is incorrect."));
  }
  const error = checkNewPassword(newPassword, currentPassword);
  if (error) {
    return mockError(new ApiError(400, error));
  }

  setPassword(user.id, newPassword);
  return mockResponse(undefined);
}
