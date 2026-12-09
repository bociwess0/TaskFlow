"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import { useId } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { SettingsCard } from "@/features/settings/components/settings-card";
import {
  useOrganizationSettings,
  useUpdateOrganizationSettings,
} from "@/features/settings/hooks/use-organization-settings";
import {
  getOrganizationDefaults,
  type OrganizationSettingsFormValues,
  organizationSettingsSchema,
  toOrganizationSettings,
} from "@/features/settings/schemas";
import { useCurrentUser } from "@/hooks/use-current-user";
import {
  AVAILABLE_THRESHOLD_MAX,
  AVAILABLE_THRESHOLD_MIN,
  checkUtilizationThresholds,
  OVERALLOCATED_THRESHOLD_MAX,
  OVERALLOCATED_THRESHOLD_MIN,
} from "@/lib/organization-rules";
import { canManageOrganization } from "@/lib/user-role";
import type { OrganizationSettings } from "@/types/settings";

const CARD_TITLE = "Organization";
const CARD_DESCRIPTION = "Settings that apply to everyone in the organization.";
const CONTROL_CLASS = "h-10 bg-card";

/** Organization settings for admins; anyone else sees that they have no access. */
export function OrganizationSettingsForm() {
  const { data: currentUser, isPending, isError, refetch } = useCurrentUser();

  if (isPending) {
    return <OrganizationSkeleton />;
  }

  if (isError) {
    return (
      <SettingsCard title={CARD_TITLE} description={CARD_DESCRIPTION}>
        <ErrorState message="Could not load your account." onRetry={() => refetch()} />
      </SettingsCard>
    );
  }

  if (!canManageOrganization(currentUser)) {
    return (
      <SettingsCard title={CARD_TITLE}>
        <EmptyState icon={Lock} message="Only admins can view and change organization settings." />
      </SettingsCard>
    );
  }

  return <AdminOrganizationSettings />;
}

function AdminOrganizationSettings() {
  const { data, isPending, isError, refetch } = useOrganizationSettings();

  if (isPending) {
    return <OrganizationSkeleton />;
  }

  if (isError) {
    return (
      <SettingsCard title={CARD_TITLE} description={CARD_DESCRIPTION}>
        <ErrorState message="Could not load organization settings." onRetry={() => refetch()} />
      </SettingsCard>
    );
  }

  return (
    <SettingsCard title={CARD_TITLE} description={CARD_DESCRIPTION}>
      <OrganizationForm settings={data} />
    </SettingsCard>
  );
}

function OrganizationForm({ settings }: { settings: OrganizationSettings }) {
  const id = useId();
  const updateSettings = useUpdateOrganizationSettings();
  const { register, control, handleSubmit, reset, formState } =
    useForm<OrganizationSettingsFormValues>({
      resolver: zodResolver(organizationSettingsSchema),
      defaultValues: getOrganizationDefaults(settings),
    });
  const { errors, isDirty } = formState;
  const [available, overallocated] = useWatch({ control, name: ["available", "overallocated"] });

  const onSubmit = (values: OrganizationSettingsFormValues) =>
    updateSettings.mutate(toOrganizationSettings(values), {
      onSuccess: (saved) => reset(getOrganizationDefaults(saved)),
    });

  const fieldId = (name: keyof OrganizationSettingsFormValues) => `${id}-${name}`;
  const errorId = (name: keyof OrganizationSettingsFormValues) => `${id}-${name}-error`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-8">
      <section aria-labelledby={`${id}-thresholds`} className="flex flex-col gap-4">
        <div>
          <h3 id={`${id}-thresholds`} className="font-medium">
            Utilization thresholds
          </h3>
          <p className="text-sm text-muted-foreground">
            A member&apos;s status on Resources comes from their total allocation.
          </p>
        </div>
        <FieldGroup className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.available)}>
            <FieldLabel htmlFor={fieldId("available")}>Available below (%)</FieldLabel>
            <Input
              id={fieldId("available")}
              type="number"
              inputMode="numeric"
              min={AVAILABLE_THRESHOLD_MIN}
              max={AVAILABLE_THRESHOLD_MAX}
              step={1}
              className={CONTROL_CLASS}
              aria-invalid={Boolean(errors.available)}
              aria-describedby={errors.available ? errorId("available") : undefined}
              {...register("available")}
            />
            <FieldError id={errorId("available")} errors={[errors.available]} />
          </Field>
          <Field data-invalid={Boolean(errors.overallocated)}>
            <FieldLabel htmlFor={fieldId("overallocated")}>Overallocated above (%)</FieldLabel>
            <Input
              id={fieldId("overallocated")}
              type="number"
              inputMode="numeric"
              min={OVERALLOCATED_THRESHOLD_MIN}
              max={OVERALLOCATED_THRESHOLD_MAX}
              step={1}
              className={CONTROL_CLASS}
              aria-invalid={Boolean(errors.overallocated)}
              aria-describedby={errors.overallocated ? errorId("overallocated") : undefined}
              {...register("overallocated")}
            />
            <FieldError id={errorId("overallocated")} errors={[errors.overallocated]} />
          </Field>
        </FieldGroup>
        <ThresholdPreview available={available} overallocated={overallocated} />
      </section>

      <Controller
        control={control}
        name="allowRegistration"
        render={({ field }) => (
          <Field orientation="horizontal" className="rounded-lg border p-4">
            <FieldContent>
              <FieldLabel htmlFor={fieldId("allowRegistration")}>
                Allow self-registration
              </FieldLabel>
              <FieldDescription>
                People can create an account without an invitation.
              </FieldDescription>
            </FieldContent>
            <Switch
              id={fieldId("allowRegistration")}
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          </Field>
        )}
      />

      <div>
        <Button
          type="submit"
          size="lg"
          className="h-10 px-4"
          disabled={!isDirty || updateSettings.isPending}
        >
          {updateSettings.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}

/** What the statuses will be with the entered thresholds, while they are valid. */
function ThresholdPreview({
  available,
  overallocated,
}: {
  available: string;
  overallocated: string;
}) {
  const thresholds = { available: Number(available), overallocated: Number(overallocated) };
  const isValid =
    available !== "" && overallocated !== "" && !checkUtilizationThresholds(thresholds);

  return (
    <p className="rounded-lg bg-muted/50 px-3 py-2.5 text-sm" aria-live="polite">
      {isValid
        ? `Available below ${thresholds.available}% · Active ${thresholds.available}–${thresholds.overallocated}% · Overallocated above ${thresholds.overallocated}%`
        : "Enter valid thresholds to see the statuses."}
    </p>
  );
}

function OrganizationSkeleton() {
  return (
    <SettingsCard title={CARD_TITLE} description={CARD_DESCRIPTION}>
      <div
        className="flex flex-col gap-6"
        aria-busy="true"
        aria-label="Loading organization settings"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-10 w-32" />
      </div>
    </SettingsCard>
  );
}
