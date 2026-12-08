import { z } from "zod";
import { checkNewEmail } from "@/lib/account-rules";
import {
  checkAvailableThreshold,
  checkOverallocatedThreshold,
  checkThresholdOrder,
} from "@/lib/organization-rules";
import { NOTIFICATION_EVENTS } from "@/lib/notification-preferences";
import { checkNewPassword, checkPasswordConfirmation } from "@/lib/password-rules";
import { checkBio, checkJobTitle, checkName } from "@/lib/profile-rules";
import type { OrganizationSettings, Profile, UpdateProfileInput } from "@/types/settings";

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

/** Change of e-mail; the new one must differ from currentEmail. */
export function getChangeEmailSchema(currentEmail: string) {
  return z.object({
    newEmail: z.string().superRefine(fromRule((value) => checkNewEmail(value, currentEmail))),
    currentPassword: z.string().min(1, "Enter your current password."),
  });
}

export type ChangeEmailFormValues = z.infer<ReturnType<typeof getChangeEmailSchema>>;

export const CHANGE_EMAIL_DEFAULTS: ChangeEmailFormValues = { newEmail: "", currentPassword: "" };

export const notificationPreferencesSchema = z.object({
  preferences: z.array(
    z.object({ event: z.enum(NOTIFICATION_EVENTS), inApp: z.boolean(), email: z.boolean() }),
  ),
});

export type NotificationPreferencesFormValues = z.infer<typeof notificationPreferencesSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: z.string(),
    confirmPassword: z.string(),
  })
  .superRefine((values, context) => {
    const newPasswordError = checkNewPassword(values.newPassword, values.currentPassword);
    if (newPasswordError) {
      context.addIssue({ code: "custom", message: newPasswordError, path: ["newPassword"] });
    }
    const confirmationError = checkPasswordConfirmation(values.newPassword, values.confirmPassword);
    if (confirmationError) {
      context.addIssue({ code: "custom", message: confirmationError, path: ["confirmPassword"] });
    }
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

export const CHANGE_PASSWORD_DEFAULTS: ChangePasswordFormValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

/** Values are kept as the inputs give them (thresholds are strings); onSubmit converts them. */
export const organizationSettingsSchema = z
  .object({
    available: z.string().trim().min(1, "Enter a percentage."),
    overallocated: z.string().trim().min(1, "Enter a percentage."),
    allowRegistration: z.boolean(),
  })
  .superRefine((values, context) => {
    const available = Number(values.available);
    const overallocated = Number(values.overallocated);
    const availableError = checkAvailableThreshold(available);
    const overallocatedError = checkOverallocatedThreshold(overallocated);
    if (availableError) {
      context.addIssue({ code: "custom", message: availableError, path: ["available"] });
    }
    if (overallocatedError) {
      context.addIssue({ code: "custom", message: overallocatedError, path: ["overallocated"] });
    }
    const orderError =
      !availableError && !overallocatedError && checkThresholdOrder({ available, overallocated });
    if (orderError) {
      context.addIssue({ code: "custom", message: orderError, path: ["overallocated"] });
    }
  });

export type OrganizationSettingsFormValues = z.infer<typeof organizationSettingsSchema>;

export function getOrganizationDefaults(
  settings: OrganizationSettings,
): OrganizationSettingsFormValues {
  return {
    available: String(settings.thresholds.available),
    overallocated: String(settings.thresholds.overallocated),
    allowRegistration: settings.allowRegistration,
  };
}

export function toOrganizationSettings(
  values: OrganizationSettingsFormValues,
): OrganizationSettings {
  return {
    thresholds: {
      available: Number(values.available),
      overallocated: Number(values.overallocated),
    },
    allowRegistration: values.allowRegistration,
  };
}
