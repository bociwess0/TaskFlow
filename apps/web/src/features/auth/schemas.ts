import { z } from "zod";
import { checkEmail } from "@/lib/account-rules";
import { fromRule } from "@/lib/form-rules";
import { checkPasswordConfirmation, checkPasswordStrength } from "@/lib/password-rules";
import { checkName } from "@/lib/profile-rules";

export const signInSchema = z.object({
  email: z.string().superRefine(fromRule(checkEmail)),
  // No strength rules here: the password is only compared, and older passwords may differ.
  password: z.string().min(1, "Enter your password."),
});

export type SignInFormValues = z.infer<typeof signInSchema>;

export const SIGN_IN_DEFAULTS: SignInFormValues = { email: "", password: "" };

/** A new password with its confirmation (sign-up, reset, invitation). */
export const newPasswordFields = {
  password: z.string().superRefine(fromRule(checkPasswordStrength)),
  confirmPassword: z.string(),
};

export function confirmationMatches(
  values: { password: string; confirmPassword: string },
  context: z.RefinementCtx,
) {
  const message = checkPasswordConfirmation(values.password, values.confirmPassword);
  if (message) context.addIssue({ code: "custom", message, path: ["confirmPassword"] });
}

export const registerSchema = z
  .object({
    name: z.string().superRefine(fromRule(checkName)),
    email: z.string().superRefine(fromRule(checkEmail)),
    ...newPasswordFields,
  })
  .superRefine(confirmationMatches);

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const REGISTER_DEFAULTS: RegisterFormValues = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export const forgotPasswordSchema = z.object({
  email: z.string().superRefine(fromRule(checkEmail)),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object(newPasswordFields).superRefine(confirmationMatches);

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const RESET_PASSWORD_DEFAULTS: ResetPasswordFormValues = {
  password: "",
  confirmPassword: "",
};

export const acceptInvitationSchema = z
  .object({ name: z.string().superRefine(fromRule(checkName)), ...newPasswordFields })
  .superRefine(confirmationMatches);

export type AcceptInvitationFormValues = z.infer<typeof acceptInvitationSchema>;
