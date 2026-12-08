import { z } from "zod";
import { checkBio, checkJobTitle, checkName } from "@/lib/profile-rules";
import type { Profile, UpdateProfileInput } from "@/types/settings";

/** Turns a rule from lib (message or null) into a Zod check, so the form and service agree. */
function fromRule(check: (value: string) => string | null) {
  return (value: string, context: z.RefinementCtx) => {
    const message = check(value);
    if (message) context.addIssue({ code: "custom", message });
  };
}

export const profileSchema = z.object({
  name: z.string().superRefine(fromRule(checkName)),
  jobTitle: z.string().superRefine(fromRule(checkJobTitle)),
  bio: z.string().superRefine(fromRule(checkBio)),
  /** Data URL of a new photo, the stored URL, or null for no photo (initials). */
  avatarUrl: z.string().nullable(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export function getProfileDefaults(profile: Profile): ProfileFormValues {
  return {
    name: profile.name,
    jobTitle: profile.jobTitle,
    bio: profile.bio,
    avatarUrl: profile.avatarUrl ?? null,
  };
}

export function toUpdateProfileInput(values: ProfileFormValues): UpdateProfileInput {
  return {
    name: values.name.trim(),
    jobTitle: values.jobTitle.trim(),
    bio: values.bio.trim(),
    avatarUrl: values.avatarUrl,
  };
}
