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
