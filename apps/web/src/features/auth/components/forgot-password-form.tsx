"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import Link from "next/link";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { MockTabNote } from "@/components/shared/mock-tab-note";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthFooterLink } from "@/features/auth/components/auth-footer-link";
import { useRequestPasswordReset } from "@/features/auth/hooks/use-password-reset";
import { type ForgotPasswordFormValues, forgotPasswordSchema } from "@/features/auth/schemas";

/** Forgot password: always the same answer, so it doesn't reveal which e-mails have accounts. */
export function ForgotPasswordForm() {
  const id = useId();
  const requestReset = useRequestPasswordReset();
  const { register, handleSubmit, formState } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });
  const { errors } = formState;

  if (requestReset.isSuccess) {
    const { demoToken } = requestReset.data;
    return (
      <AuthCard title="Check your email">
        <div className="flex flex-col gap-6">
          <Alert className="border-success/30 bg-success/10 px-3 py-2.5">
            <MailCheck aria-hidden />
            <AlertDescription className="text-foreground">
              If an account exists for this email, we&apos;ve sent a reset link.
            </AlertDescription>
          </Alert>
          {/* Until e-mail exists (phase 2), the mock shows the link here. */}
          {demoToken && (
            <Alert className="border-dashed px-3 py-2.5">
              <AlertTitle>Demo only: e-mail isn&apos;t set up yet</AlertTitle>
              <AlertDescription className="flex flex-col gap-2">
                <Link
                  href={`/reset-password?token=${encodeURIComponent(demoToken)}`}
                  className="font-medium text-primary underline underline-offset-4"
                >
                  Open the reset link
                </Link>
                <MockTabNote />
              </AlertDescription>
            </Alert>
          )}
          <AuthFooterLink text="Remembered it?" href="/login" label="Back to sign in" />
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Forgot your password?"
      description="Enter your email and we'll send you a link to set a new one."
    >
      <form
        onSubmit={handleSubmit(({ email }) => requestReset.mutate(email))}
        noValidate
        className="flex flex-col gap-6"
      >
        <FieldGroup>
          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
            <Input
              id={`${id}-email`}
              type="email"
              autoComplete="email"
              placeholder="name@company.com"
              className="h-10 bg-card"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${id}-email-error` : undefined}
              {...register("email")}
            />
            <FieldError
              id={`${id}-email-error`}
              errors={[
                errors.email ??
                  (requestReset.error ? { message: requestReset.error.message } : undefined),
              ]}
            />
          </Field>
        </FieldGroup>
        <Button type="submit" size="lg" className="h-10 w-full" disabled={requestReset.isPending}>
          {requestReset.isPending ? "Sending..." : "Send reset link"}
        </Button>
        <AuthFooterLink text="Remembered it?" href="/login" label="Back to sign in" />
      </form>
    </AuthCard>
  );
}
