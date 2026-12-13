"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthFooterLink } from "@/features/auth/components/auth-footer-link";
import { DemoAccounts } from "@/features/auth/components/demo-accounts";
import { OAuthButtons } from "@/features/auth/components/oauth-buttons";
import { useAuthSettings } from "@/features/auth/hooks/use-auth-settings";
import { useSignIn } from "@/features/auth/hooks/use-sign-in";
import { SIGN_IN_DEFAULTS, type SignInFormValues, signInSchema } from "@/features/auth/schemas";
import { getSafeNextPath } from "@/lib/session";

const CONTROL_CLASS = "h-10 bg-card";
const ALERT_CLASS = "border-danger/30 bg-danger/10 px-3 py-2.5";

/** Sign-in card; after signing in the user goes to ?next= (a path of the app) or the dashboard. */
export function LoginForm() {
  const id = useId();
  const router = useRouter();
  const searchParams = useSearchParams();
  const signIn = useSignIn();
  const { data: authSettings } = useAuthSettings();
  const { register, handleSubmit, setValue, formState } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: SIGN_IN_DEFAULTS,
  });
  const { errors } = formState;

  const onSubmit = (values: SignInFormValues) =>
    signIn.mutate(values, {
      onSuccess: () => router.replace(getSafeNextPath(searchParams.get("next"))),
    });

  const fillDemoAccount = (email: string, password: string) => {
    signIn.reset();
    setValue("email", email, { shouldValidate: formState.isSubmitted });
    setValue("password", password, { shouldValidate: formState.isSubmitted });
  };

  const fieldId = (name: keyof SignInFormValues) => `${id}-${name}`;
  const errorId = (name: keyof SignInFormValues) => `${id}-${name}-error`;

  return (
    <>
      <AuthCard title="Welcome back" description="Sign in to your account">
        <div className="flex flex-col gap-6">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
            <FieldGroup className="gap-5">
              <Field data-invalid={Boolean(errors.email)}>
                <FieldLabel htmlFor={fieldId("email")}>Email</FieldLabel>
                <Input
                  id={fieldId("email")}
                  type="email"
                  autoComplete="email"
                  placeholder="name@company.com"
                  className={CONTROL_CLASS}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? errorId("email") : undefined}
                  {...register("email")}
                />
                <FieldError id={errorId("email")} errors={[errors.email]} />
              </Field>

              <Field data-invalid={Boolean(errors.password)}>
                <div className="flex items-center justify-between gap-2">
                  <FieldLabel htmlFor={fieldId("password")}>Password</FieldLabel>
                  <Link
                    href="/forgot-password"
                    className="text-sm text-primary underline-offset-4 hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <Input
                  id={fieldId("password")}
                  type="password"
                  autoComplete="current-password"
                  className={CONTROL_CLASS}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? errorId("password") : undefined}
                  {...register("password")}
                />
                <FieldError id={errorId("password")} errors={[errors.password]} />
              </Field>
            </FieldGroup>

            {signIn.isError && (
              <Alert variant="destructive" className={ALERT_CLASS}>
                <CircleAlert aria-hidden />
                <AlertDescription>{signIn.error.message}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" size="lg" className="h-10 w-full" disabled={signIn.isPending}>
              {signIn.isPending ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <FieldSeparator>or continue with</FieldSeparator>
          <OAuthButtons />

          {/* Only when the admin allows self-registration. */}
          {authSettings?.allowRegistration && (
            <AuthFooterLink text="Don't have an account?" href="/register" label="Sign up" />
          )}
        </div>
      </AuthCard>
      <DemoAccounts onPick={fillDemoAccount} />
    </>
  );
}

/** Same size as the card while ?next= is read on the client. */
export function LoginFormSkeleton() {
  return <Skeleton className="h-[34rem] w-full rounded-xl" />;
}
