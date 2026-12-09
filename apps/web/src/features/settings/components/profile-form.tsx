"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { type ChangeEvent, useId, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ErrorState } from "@/components/shared/error-state";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { SettingsCard } from "@/features/settings/components/settings-card";
import { useProfile } from "@/features/settings/hooks/use-profile";
import { useUpdateProfile } from "@/features/settings/hooks/use-update-profile";
import {
  getProfileDefaults,
  type ProfileFormValues,
  profileSchema,
  toUpdateProfileInput,
} from "@/features/settings/schemas";
import { AVATAR_TYPES, BIO_MAX, checkAvatarFile } from "@/lib/profile-rules";
import type { Profile } from "@/types/settings";

const CARD_TITLE = "Profile Information";
const CONTROL_CLASS = "h-10 bg-card";
const BUTTON_CLASS = "h-10 px-4";
// Initials scale with the large avatar.
const AVATAR_CLASS = "size-20 [&_[data-slot=avatar-fallback]]:text-xl";

/** Profile settings: photo, name, job title and bio of the signed-in user. */
export function ProfileForm() {
  const { data: profile, isPending, isError, refetch } = useProfile();

  if (isPending) {
    return <ProfileFormSkeleton />;
  }

  if (isError) {
    return (
      <SettingsCard title={CARD_TITLE}>
        <ErrorState message="Could not load your profile." onRetry={() => refetch()} />
      </SettingsCard>
    );
  }

  return (
    <SettingsCard title={CARD_TITLE}>
      <ProfileFields profile={profile} />
    </SettingsCard>
  );
}

function ProfileFields({ profile }: { profile: Profile }) {
  const id = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const updateProfile = useUpdateProfile();

  const { register, control, handleSubmit, setValue, reset, formState } =
    useForm<ProfileFormValues>({
      resolver: zodResolver(profileSchema),
      defaultValues: getProfileDefaults(profile),
    });
  const { errors, isDirty } = formState;
  const avatarUrl = useWatch({ control, name: "avatarUrl" });

  const setAvatar = (value: string | null) => setValue("avatarUrl", value, { shouldDirty: true });

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Clear the input, so choosing the same file again still triggers a change.
    event.target.value = "";
    if (!file) return;

    const error = checkAvatarFile(file);
    setPhotoError(error);
    if (error) return;

    // Preview right away; the photo is saved with the rest of the form.
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setAvatar(reader.result);
    };
    reader.onerror = () => setPhotoError("Could not read the photo. Try another file.");
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setPhotoError(null);
    setAvatar(null);
  };

  const onSubmit = (values: ProfileFormValues) =>
    updateProfile.mutate(toUpdateProfileInput(values), {
      // The form starts again from the saved values, so Save is disabled until the next change.
      onSuccess: (saved) => reset(getProfileDefaults(saved)),
    });

  const fieldId = (name: string) => `${id}-${name}`;
  const errorId = (name: string) => `${id}-${name}-error`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <UserAvatar
          user={{ name: profile.name, avatarUrl: avatarUrl ?? undefined }}
          className={AVATAR_CLASS}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-lg font-semibold">{profile.name}</span>
          <span className="truncate text-sm text-muted-foreground">{profile.jobTitle}</span>
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
          <div className="flex flex-wrap gap-2">
            {avatarUrl && (
              <Button
                type="button"
                variant="ghost"
                size="lg"
                className={BUTTON_CLASS}
                onClick={removePhoto}
              >
                <Trash2 data-icon="inline-start" />
                Remove
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="lg"
              className={BUTTON_CLASS}
              aria-describedby={`${fieldId("photo")}-hint`}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload data-icon="inline-start" />
              Upload Photo
            </Button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept={AVATAR_TYPES.join(",")}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={onFileChange}
          />
          {photoError ? (
            <p id={`${fieldId("photo")}-hint`} role="alert" className="text-sm text-destructive">
              {photoError}
            </p>
          ) : (
            <p id={`${fieldId("photo")}-hint`} className="text-xs text-muted-foreground">
              JPG, PNG or WebP, up to 2 MB.
            </p>
          )}
        </div>
      </div>

      <FieldGroup className="grid gap-5 sm:grid-cols-2">
        <Field data-invalid={Boolean(errors.name)}>
          <FieldLabel htmlFor={fieldId("name")}>Full Name</FieldLabel>
          <Input
            id={fieldId("name")}
            autoComplete="name"
            className={CONTROL_CLASS}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? errorId("name") : undefined}
            {...register("name")}
          />
          <FieldError id={errorId("name")} errors={[errors.name]} />
        </Field>

        <Field>
          <FieldLabel htmlFor={fieldId("email")}>Email</FieldLabel>
          <Input
            id={fieldId("email")}
            type="email"
            value={profile.email}
            readOnly
            className={`${CONTROL_CLASS} text-muted-foreground`}
            aria-describedby={`${fieldId("email")}-hint`}
          />
          <FieldDescription id={`${fieldId("email")}-hint`}>
            You can change it in{" "}
            <Link href="/settings/account" className="underline underline-offset-4">
              Account
            </Link>
            .
          </FieldDescription>
        </Field>

        <Field data-invalid={Boolean(errors.jobTitle)}>
          <FieldLabel htmlFor={fieldId("jobTitle")}>Job Title</FieldLabel>
          <Input
            id={fieldId("jobTitle")}
            autoComplete="organization-title"
            className={CONTROL_CLASS}
            aria-invalid={Boolean(errors.jobTitle)}
            aria-describedby={errors.jobTitle ? errorId("jobTitle") : undefined}
            {...register("jobTitle")}
          />
          <FieldError id={errorId("jobTitle")} errors={[errors.jobTitle]} />
        </Field>

        <Field data-invalid={Boolean(errors.bio)}>
          <FieldLabel htmlFor={fieldId("bio")}>
            Bio <span className="font-normal text-muted-foreground">(optional)</span>
          </FieldLabel>
          <Textarea
            id={fieldId("bio")}
            rows={3}
            className="bg-card"
            aria-invalid={Boolean(errors.bio)}
            aria-describedby={errors.bio ? errorId("bio") : `${fieldId("bio")}-hint`}
            {...register("bio")}
          />
          {errors.bio ? (
            <FieldError id={errorId("bio")} errors={[errors.bio]} />
          ) : (
            <FieldDescription id={`${fieldId("bio")}-hint`}>
              Up to {BIO_MAX} characters.
            </FieldDescription>
          )}
        </Field>
      </FieldGroup>

      <div>
        <Button
          type="submit"
          size="lg"
          className={BUTTON_CLASS}
          disabled={!isDirty || updateProfile.isPending}
        >
          {updateProfile.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}

function ProfileFormSkeleton() {
  return (
    <SettingsCard title={CARD_TITLE}>
      <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading profile">
        <div className="flex items-center gap-4">
          <Skeleton className="size-20 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-28" />
          </div>
          <Skeleton className="hidden h-10 w-36 sm:block" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="flex flex-col gap-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
    </SettingsCard>
  );
}
