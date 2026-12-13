"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { RoleBadge } from "@/components/shared/role-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthFooterLink } from "@/features/auth/components/auth-footer-link";
import { NewPasswordFields } from "@/features/auth/components/new-password-fields";
import { useAcceptInvitation, useInvitation } from "@/features/auth/hooks/use-invitation";
import { type AcceptInvitationFormValues, acceptInvitationSchema } from "@/features/auth/schemas";
import { DEFAULT_SIGNED_IN_PATH } from "@/lib/session";
import type { Invitation } from "@/types/auth";

const CONTROL_CLASS = "h-10 bg-card";
const ALERT_CLASS = "border-danger/30 bg-danger/10 px-3 py-2.5";

/** Accepting an invitation (?token=): set a name and password, then you're signed in. */
export function AcceptInvitationForm() {
  const token = useSearchParams().get("token") ?? "";
  if (!token) {
    return <InvalidInvitation message="This invitation link is invalid." />;
  }
  return <InvitationWithToken token={token} />;
}

function InvitationWithToken({ token }: { token: string }) {
  const invitation = useInvitation(token);

  if (invitation.isPending) {
    return <AcceptInvitationSkeleton />;
  }
  if (invitation.isError) {
    return <InvalidInvitation message={invitation.error.message} />;
  }
  return <JoinForm token={token} invitation={invitation.data} />;
}

function JoinForm({ token, invitation }: { token: string; invitation: Invitation }) {
  const id = useId();
  const router = useRouter();
  const acceptInvitation = useAcceptInvitation();
  const { register, handleSubmit, formState } = useForm<AcceptInvitationFormValues>({
    resolver: zodResolver(acceptInvitationSchema),
    defaultValues: { name: invitation.name, password: "", confirmPassword: "" },
  });
  const { errors } = formState;

  const onSubmit = ({ name, password }: AcceptInvitationFormValues) =>
    acceptInvitation.mutate(
      { token, name, password },
      { onSuccess: () => router.replace(DEFAULT_SIGNED_IN_PATH) },
    );

  return (
    <AuthCard
      title="Join TaskFlow"
      description={`${invitation.invitedBy} invited you to join the workspace.`}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
        <FieldGroup className="gap-5">
          <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <Field>
              <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
              <Input
                id={`${id}-email`}
                type="email"
                value={invitation.email}
                readOnly
                className={`${CONTROL_CLASS} text-muted-foreground`}
              />
            </Field>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Role</span>
              <RoleBadge role={invitation.role} className="h-10 justify-center" />
            </div>
          </div>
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
          <NewPasswordFields
            id={id}
            password={register("password")}
            confirmPassword={register("confirmPassword")}
            errors={errors}
          />
        </FieldGroup>
        {acceptInvitation.isError && (
          <Alert variant="destructive" className={ALERT_CLASS}>
            <CircleAlert aria-hidden />
            <AlertDescription>{acceptInvitation.error.message}</AlertDescription>
          </Alert>
        )}
        <Button
          type="submit"
          size="lg"
          className="h-10 w-full"
          disabled={acceptInvitation.isPending}
        >
          {acceptInvitation.isPending ? "Joining..." : "Join TaskFlow"}
        </Button>
      </form>
    </AuthCard>
  );
}

function InvalidInvitation({ message }: { message: string }) {
  return (
    <AuthCard title="Invitation doesn't work" description={message}>
      <AuthFooterLink text="Already have an account?" href="/login" label="Sign in" />
    </AuthCard>
  );
}

export function AcceptInvitationSkeleton() {
  return <Skeleton className="h-[34rem] w-full rounded-xl" />;
}
