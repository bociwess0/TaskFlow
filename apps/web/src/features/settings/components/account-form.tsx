"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { SettingsCard } from "@/features/settings/components/settings-card";
import { useChangeEmail } from "@/features/settings/hooks/use-change-email";
import { useProfile } from "@/features/settings/hooks/use-profile";
import {
  CHANGE_EMAIL_DEFAULTS,
  type ChangeEmailFormValues,
  getChangeEmailSchema,
} from "@/features/settings/schemas";
import { ApiError } from "@/services/api-error";

const CARD_TITLE = "Email Address";
const CARD_DESCRIPTION = "The email you sign in with and receive notifications on.";
const CONTROL_CLASS = "h-10 bg-card";

/** Account settings: change the sign-in e-mail, confirmed with the current password. */
export function AccountForm() {
  const { data: profile, isPending, isError, refetch } = useProfile();

  if (isPending) {
    return (
      <SettingsCard title={CARD_TITLE} description={CARD_DESCRIPTION}>
        <div className="flex flex-col gap-5" aria-busy="true" aria-label="Loading account">
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-32" />
        </div>
      </SettingsCard>
    );
  }

  if (isError) {
    return (
      <SettingsCard title={CARD_TITLE} description={CARD_DESCRIPTION}>
        <ErrorState message="Could not load your account." onRetry={() => refetch()} />
      </SettingsCard>
    );
  }

  return (
    <SettingsCard title={CARD_TITLE} description={CARD_DESCRIPTION}>
      <ChangeEmailForm currentEmail={profile.email} />
    </SettingsCard>
  );
}

function ChangeEmailForm({ currentEmail }: { currentEmail: string }) {
  const id = useId();
  const changeEmail = useChangeEmail();
  const { register, handleSubmit, reset, setError, formState } = useForm<ChangeEmailFormValues>({
    resolver: zodResolver(getChangeEmailSchema(currentEmail)),
    defaultValues: CHANGE_EMAIL_DEFAULTS,
  });
  const { errors } = formState;

  // The form already checks the e-mail itself, so from the API a 409 is a taken e-mail and a
  // 400 a wrong password; each goes under its field.
  const onSubmit = (values: ChangeEmailFormValues) =>
    changeEmail.mutate(values, {
      onSuccess: () => reset(CHANGE_EMAIL_DEFAULTS),
      onError: (error) => {
        if (error instanceof ApiError && error.status === 409) {
          setError("newEmail", { message: error.message }, { shouldFocus: true });
        } else {
          setError("currentPassword", { message: error.message }, { shouldFocus: true });
        }
      },
    });

  const fieldId = (name: keyof ChangeEmailFormValues) => `${id}-${name}`;
  const errorId = (name: keyof ChangeEmailFormValues) => `${id}-${name}-error`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex max-w-md flex-col gap-6">
      <p className="text-sm">
        Current email: <span className="font-medium">{currentEmail}</span>
      </p>
      <FieldGroup className="gap-5">
        <Field data-invalid={Boolean(errors.newEmail)}>
          <FieldLabel htmlFor={fieldId("newEmail")}>New email</FieldLabel>
          <Input
            id={fieldId("newEmail")}
            type="email"
            autoComplete="email"
            className={CONTROL_CLASS}
            aria-invalid={Boolean(errors.newEmail)}
            aria-describedby={errors.newEmail ? errorId("newEmail") : undefined}
            {...register("newEmail")}
          />
          <FieldError id={errorId("newEmail")} errors={[errors.newEmail]} />
        </Field>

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
      </FieldGroup>

      <div>
        <Button type="submit" size="lg" className="h-10 px-4" disabled={changeEmail.isPending}>
          {changeEmail.isPending ? "Updating..." : "Update Email"}
        </Button>
      </div>
    </form>
  );
}
