import type { FieldError as FormFieldError, UseFormRegisterReturn } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PASSWORD_MIN_LENGTH } from "@/lib/password-rules";

const CONTROL_CLASS = "h-10 bg-card";

interface NewPasswordFieldsProps {
  /** Prefix for element ids (from useId). */
  id: string;
  password: UseFormRegisterReturn;
  confirmPassword: UseFormRegisterReturn;
  errors: { password?: FormFieldError; confirmPassword?: FormFieldError };
  passwordLabel?: string;
}

/** Password and its confirmation with the password rules as a hint (sign-up, reset, invitation). */
export function NewPasswordFields({
  id,
  password,
  confirmPassword,
  errors,
  passwordLabel = "Password",
}: NewPasswordFieldsProps) {
  const hintId = `${id}-password-hint`;
  const passwordErrorId = `${id}-password-error`;
  const confirmErrorId = `${id}-confirmPassword-error`;

  return (
    <>
      <Field data-invalid={Boolean(errors.password)}>
        <FieldLabel htmlFor={`${id}-password`}>{passwordLabel}</FieldLabel>
        <Input
          id={`${id}-password`}
          type="password"
          autoComplete="new-password"
          className={CONTROL_CLASS}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? passwordErrorId : hintId}
          {...password}
        />
        {errors.password ? (
          <FieldError id={passwordErrorId} errors={[errors.password]} />
        ) : (
          <FieldDescription id={hintId}>
            At least {PASSWORD_MIN_LENGTH} characters, with a letter and a number.
          </FieldDescription>
        )}
      </Field>
      <Field data-invalid={Boolean(errors.confirmPassword)}>
        <FieldLabel htmlFor={`${id}-confirmPassword`}>Confirm password</FieldLabel>
        <Input
          id={`${id}-confirmPassword`}
          type="password"
          autoComplete="new-password"
          className={CONTROL_CLASS}
          aria-invalid={Boolean(errors.confirmPassword)}
          aria-describedby={errors.confirmPassword ? confirmErrorId : undefined}
          {...confirmPassword}
        />
        <FieldError id={confirmErrorId} errors={[errors.confirmPassword]} />
      </Field>
    </>
  );
}
