import { checkNewEmail } from "@/lib/account-rules";
import { checkAvatarDataUrl, checkBio, checkJobTitle, checkName } from "@/lib/profile-rules";
import { ApiError } from "@/services/api-error";
import { getMockCurrentUser, isMockPasswordCorrect } from "@/services/auth-service";
import { saveStoredUser } from "@/services/mock/user-store";
import { mockError, mockResponse } from "@/services/mock-response";
import { isEmailTaken } from "@/services/team-service";
import type { ChangeEmailInput, Profile, UpdateProfileInput } from "@/types/settings";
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
  if (!isMockPasswordCorrect(currentPassword)) {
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
