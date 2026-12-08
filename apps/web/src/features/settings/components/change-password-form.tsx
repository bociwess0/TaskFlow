"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SettingsCard } from "@/features/settings/components/settings-card";
import { useChangePassword } from "@/features/settings/hooks/use-change-password";
import {
  CHANGE_PASSWORD_DEFAULTS,
  type ChangePasswordFormValues,
  changePasswordSchema,
} from "@/features/settings/schemas";
import { PASSWORD_MIN_LENGTH } from "@/lib/password-rules";

const CONTROL_CLASS = "h-10 bg-card";

/** Security settings: change the password with the current one. */
export function ChangePasswordForm() {
  const id = useId();
  const changePassword = useChangePassword();
  const { register, handleSubmit, reset, setError, formState } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: CHANGE_PASSWORD_DEFAULTS,
  });
  const { errors } = formState;

  // The form checks the new password itself, so an API error is about the current password.
  const onSubmit = ({ currentPassword, newPassword }: ChangePasswordFormValues) =>
    changePassword.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => reset(CHANGE_PASSWORD_DEFAULTS),
        onError: (error) =>
          setError("currentPassword", { message: error.message }, { shouldFocus: true }),
      },
    );

  const fieldId = (name: keyof ChangePasswordFormValues) => `${id}-${name}`;
  const errorId = (name: keyof ChangePasswordFormValues) => `${id}-${name}-error`;
  const newPasswordHintId = `${id}-newPassword-hint`;

  return (
    <SettingsCard title="Change Password" description="Use a password you don't use anywhere else.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex max-w-md flex-col gap-6">
        <FieldGroup className="gap-5">
          <Field data-invalid={Boolean(errors.currentPassword)}>
            <FieldLabel htmlFor={fieldId("currentPassword")}>Current password</FieldLabel>
            <Input
              id={fieldId("currentPassword")}
              type="password"
              autoComplete="current-password"
              className={CONTROL_CLASS}
              aria-invalid={Boolean(errors.currentPassword)}
              aria-describedby={errors.currentPassword ? errorId("currentPassword") : undefined}
              {...register("currentPassword")}
            />
            <FieldError id={errorId("currentPassword")} errors={[errors.currentPassword]} />
          </Field>

          <Field data-invalid={Boolean(errors.newPassword)}>
            <FieldLabel htmlFor={fieldId("newPassword")}>New password</FieldLabel>
            <Input
              id={fieldId("newPassword")}
              type="password"
              autoComplete="new-password"
              className={CONTROL_CLASS}
              aria-invalid={Boolean(errors.newPassword)}
              aria-describedby={errors.newPassword ? errorId("newPassword") : newPasswordHintId}
              {...register("newPassword")}
            />
            {errors.newPassword ? (
              <FieldError id={errorId("newPassword")} errors={[errors.newPassword]} />
            ) : (
              <FieldDescription id={newPasswordHintId}>
                At least {PASSWORD_MIN_LENGTH} characters, with a letter and a number.
              </FieldDescription>
            )}
          </Field>

          <Field data-invalid={Boolean(errors.confirmPassword)}>
            <FieldLabel htmlFor={fieldId("confirmPassword")}>Confirm new password</FieldLabel>
            <Input
              id={fieldId("confirmPassword")}
              type="password"
              autoComplete="new-password"
              className={CONTROL_CLASS}
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={errors.confirmPassword ? errorId("confirmPassword") : undefined}
              {...register("confirmPassword")}
            />
            <FieldError id={errorId("confirmPassword")} errors={[errors.confirmPassword]} />
          </Field>
        </FieldGroup>

        <div>
          <Button type="submit" size="lg" className="h-10 px-4" disabled={changePassword.isPending}>
            {changePassword.isPending ? "Updating..." : "Update Password"}
          </Button>
        </div>
      </form>
    </SettingsCard>
  );
}
