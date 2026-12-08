import { checkAvatarDataUrl, checkBio, checkJobTitle, checkName } from "@/lib/profile-rules";
import { ApiError } from "@/services/api-error";
import { getMockCurrentUser } from "@/services/auth-service";
import { saveStoredUser } from "@/services/mock/user-store";
import { mockError, mockResponse } from "@/services/mock-response";
import type { Profile, UpdateProfileInput } from "@/types/settings";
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
