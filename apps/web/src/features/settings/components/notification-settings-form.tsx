"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SettingsCard } from "@/features/settings/components/settings-card";
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
} from "@/features/settings/hooks/use-notification-preferences";
import {
  type NotificationPreferencesFormValues,
  notificationPreferencesSchema,
} from "@/features/settings/schemas";
import {
  NOTIFICATION_EVENT_DESCRIPTION,
  NOTIFICATION_EVENT_LABEL,
} from "@/lib/notification-preferences";
import type { NotificationPreferences } from "@/types/settings";

const CARD_TITLE = "Notifications";
const CARD_DESCRIPTION = "Choose what you're notified about, in the app and by email.";
const SWITCH_CELL = "w-24 text-center";
const SKELETON_ROWS = 4;

/** Notification settings: an in-app and an e-mail switch for each event. */
export function NotificationSettingsForm() {
  const { data, isPending, isError, refetch } = useNotificationPreferences();

  if (isPending) {
    return (
      <SettingsCard title={CARD_TITLE} description={CARD_DESCRIPTION}>
        <PreferencesTable>
          <TableBody aria-busy="true" aria-label="Loading notification settings">
            {Array.from({ length: SKELETON_ROWS }, (_, index) => (
              <TableRow key={index} className="hover:bg-transparent" aria-hidden>
                <TableCell className="py-3">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="mt-1.5 h-3 w-56" />
                </TableCell>
                <TableCell className={SWITCH_CELL}>
                  <Skeleton className="mx-auto h-[18px] w-8 rounded-full" />
                </TableCell>
                <TableCell className={SWITCH_CELL}>
                  <Skeleton className="mx-auto h-[18px] w-8 rounded-full" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </PreferencesTable>
      </SettingsCard>
    );
  }

  if (isError) {
    return (
      <SettingsCard title={CARD_TITLE} description={CARD_DESCRIPTION}>
        <ErrorState message="Could not load notification settings." onRetry={() => refetch()} />
      </SettingsCard>
    );
  }

  return (
    <SettingsCard title={CARD_TITLE} description={CARD_DESCRIPTION}>
      <PreferencesForm preferences={data} />
    </SettingsCard>
  );
}

function PreferencesForm({ preferences }: { preferences: NotificationPreferences }) {
  const updatePreferences = useUpdateNotificationPreferences();
  const { control, handleSubmit, reset, formState } = useForm<NotificationPreferencesFormValues>({
    resolver: zodResolver(notificationPreferencesSchema),
    defaultValues: { preferences },
  });

  const onSubmit = (values: NotificationPreferencesFormValues) =>
    updatePreferences.mutate(values.preferences, {
      onSuccess: (saved) => reset({ preferences: saved }),
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <PreferencesTable>
        <TableBody>
          {preferences.map(({ event }, index) => {
            const label = NOTIFICATION_EVENT_LABEL[event];
            return (
              <TableRow key={event}>
                <TableCell className="py-3 whitespace-normal">
                  <p className="font-medium">{label}</p>
                  <p className="text-xs text-muted-foreground">
                    {NOTIFICATION_EVENT_DESCRIPTION[event]}
                  </p>
                </TableCell>
                <TableCell className={SWITCH_CELL}>
                  <Controller
                    control={control}
                    name={`preferences.${index}.inApp`}
                    render={({ field }) => (
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        aria-label={`${label}: in-app`}
                      />
                    )}
                  />
                </TableCell>
                <TableCell className={SWITCH_CELL}>
                  <Controller
                    control={control}
                    name={`preferences.${index}.email`}
                    render={({ field }) => (
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        aria-label={`${label}: email`}
                      />
                    )}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </PreferencesTable>

      <div>
        <Button
          type="submit"
          size="lg"
          className="h-10 px-4"
          disabled={!formState.isDirty || updatePreferences.isPending}
        >
          {updatePreferences.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}

function PreferencesTable({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow className="hover:bg-transparent">
            <TableHead>Event</TableHead>
            <TableHead className={SWITCH_CELL}>In-app</TableHead>
            <TableHead className={SWITCH_CELL}>Email</TableHead>
          </TableRow>
        </TableHeader>
        {children}
      </Table>
    </div>
  );
}
