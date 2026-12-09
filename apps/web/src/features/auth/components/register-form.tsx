"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { ErrorState } from "@/components/shared/error-state";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthFooterLink } from "@/features/auth/components/auth-footer-link";
import { NewPasswordFields } from "@/features/auth/components/new-password-fields";
import { useAuthSettings } from "@/features/auth/hooks/use-auth-settings";
import { useRegister } from "@/features/auth/hooks/use-register";
import {
  REGISTER_DEFAULTS,
  type RegisterFormValues,
  registerSchema,
} from "@/features/auth/schemas";
import { DEFAULT_SIGNED_IN_PATH } from "@/lib/session";
import { ApiError } from "@/services/api-error";

const CONTROL_CLASS = "h-10 bg-card";
const ALERT_CLASS = "border-danger/30 bg-danger/10 px-3 py-2.5";

/** Sign-up, only when the admin allows self-registration; otherwise a short explanation. */
export function RegisterForm() {
  const { data, isPending, isError, refetch } = useAuthSettings();

  if (isPending) {
    return <Skeleton className="h-[36rem] w-full rounded-xl" />;
  }

  if (isError) {
    return (
      <AuthCard title="Create an account">
        <ErrorState message="Could not load sign-up." onRetry={() => refetch()} />
      </AuthCard>
    );
  }

  if (!data.allowRegistration) {
    return (
      <AuthCard
        title="Registration is disabled"
        description="Ask your administrator for an invitation."
      >
        <AuthFooterLink text="Already have an account?" href="/login" label="Sign in" />
      </AuthCard>
    );
  }

  return <RegisterFields />;
}

function RegisterFields() {
  const id = useId();
  const router = useRouter();
  const registerUser = useRegister();
  const { register, handleSubmit, setError, formState } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: REGISTER_DEFAULTS,
  });
  const { errors } = formState;

  // A taken e-mail goes under its field; anything else (e.g. registration just turned off) above
  // the button.
  const onSubmit = ({ name, email, password }: RegisterFormValues) =>
    registerUser.mutate(
      { name, email, password },
      {
        onSuccess: () => router.replace(DEFAULT_SIGNED_IN_PATH),
        onError: (error) => {
          if (error instanceof ApiError && error.status === 409) {
            setError("email", { message: error.message }, { shouldFocus: true });
          }
        },
      },
    );

  const showAlert =
    registerUser.isError &&
    !(registerUser.error instanceof ApiError && registerUser.error.status === 409);

  return (
    <AuthCard title="Create an account" description="Start planning with your team">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
        <FieldGroup className="gap-5">
          <Field data-invalid={Boolean(errors.name)}>
            <FieldLabel htmlFor={`${id}-name`}>Full name</FieldLabel>
            <Input
              id={`${id}-name`}
              autoComplete="name"
              className={CONTROL_CLASS}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? `${id}-name-error` : undefined}
              {...register("name")}
            />
            <FieldError id={`${id}-name-error`} errors={[errors.name]} />
          </Field>
          <Field data-invalid={Boolean(errors.email)}>
            <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
            <Input
              id={`${id}-email`}
              type="email"
              autoComplete="email"
              placeholder="name@company.com"
              className={CONTROL_CLASS}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${id}-email-error` : undefined}
              {...register("email")}
            />
            <FieldError id={`${id}-email-error`} errors={[errors.email]} />
          </Field>
          <NewPasswordFields
            id={id}
            password={register("password")}
            confirmPassword={register("confirmPassword")}
            errors={errors}
          />
        </FieldGroup>

        {showAlert && (
          <Alert variant="destructive" className={ALERT_CLASS}>
            <CircleAlert aria-hidden />
            <AlertDescription>{registerUser.error?.message}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" size="lg" className="h-10 w-full" disabled={registerUser.isPending}>
          {registerUser.isPending ? "Creating account..." : "Create account"}
        </Button>
        <AuthFooterLink text="Already have an account?" href="/login" label="Sign in" />
      </form>
    </AuthCard>
  );
}
