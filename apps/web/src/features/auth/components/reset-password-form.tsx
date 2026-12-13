"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, CircleCheck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthFooterLink } from "@/features/auth/components/auth-footer-link";
import { NewPasswordFields } from "@/features/auth/components/new-password-fields";
import { usePasswordResetToken, useResetPassword } from "@/features/auth/hooks/use-password-reset";
import {
  RESET_PASSWORD_DEFAULTS,
  type ResetPasswordFormValues,
  resetPasswordSchema,
} from "@/features/auth/schemas";

const ALERT_CLASS = "border-danger/30 bg-danger/10 px-3 py-2.5";

/** New password from a reset link (?token=); a link that doesn't work offers a new one. */
export function ResetPasswordForm() {
  const token = useSearchParams().get("token") ?? "";
  if (!token) {
    return <InvalidLink message="This reset link is invalid." />;
  }
  return <ResetWithToken token={token} />;
}

function ResetWithToken({ token }: { token: string }) {
  const tokenCheck = usePasswordResetToken(token);
  const resetPassword = useResetPassword();

  if (resetPassword.isSuccess) {
    return (
      <AuthCard title="Password changed">
        <div className="flex flex-col gap-6">
          <Alert className="border-success/30 bg-success/10 px-3 py-2.5">
            <CircleCheck aria-hidden />
            <AlertDescription className="text-foreground">
              Your password has been changed. You can sign in with the new one.
            </AlertDescription>
          </Alert>
          <AuthFooterLink text="Ready?" href="/login" label="Sign in" />
        </div>
      </AuthCard>
    );
  }

  if (tokenCheck.isPending) {
    return <ResetPasswordSkeleton />;
  }

  if (tokenCheck.isError) {
    return <InvalidLink message={tokenCheck.error.message} />;
  }

  return (
    <NewPasswordForm token={token} email={tokenCheck.data.email} resetPassword={resetPassword} />
  );
}

interface NewPasswordFormProps {
  token: string;
  email: string;
  resetPassword: ReturnType<typeof useResetPassword>;
}

function NewPasswordForm({ token, email, resetPassword }: NewPasswordFormProps) {
  const id = useId();
  const { register, handleSubmit, formState } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: RESET_PASSWORD_DEFAULTS,
  });

  return (
    <AuthCard title="Set a new password" description={`Set a new password for ${email}.`}>
      <form
        onSubmit={handleSubmit(({ password }) => resetPassword.mutate({ token, password }))}
        noValidate
        className="flex flex-col gap-6"
      >
        <FieldGroup className="gap-5">
          <NewPasswordFields
            id={id}
            password={register("password")}
            confirmPassword={register("confirmPassword")}
            errors={formState.errors}
            passwordLabel="New password"
          />
        </FieldGroup>
        {resetPassword.isError && (
          <Alert variant="destructive" className={ALERT_CLASS}>
            <CircleAlert aria-hidden />
            <AlertDescription>{resetPassword.error.message}</AlertDescription>
          </Alert>
        )}
        <Button type="submit" size="lg" className="h-10 w-full" disabled={resetPassword.isPending}>
          {resetPassword.isPending ? "Saving..." : "Set new password"}
        </Button>
      </form>
    </AuthCard>
  );
}

function InvalidLink({ message }: { message: string }) {
  return (
    <AuthCard title="Link doesn't work" description={message}>
      <AuthFooterLink
        text="Need to reset your password?"
        href="/forgot-password"
        label="Request a new link"
      />
    </AuthCard>
  );
}

export function ResetPasswordSkeleton() {
  return <Skeleton className="h-[26rem] w-full rounded-xl" />;
}
