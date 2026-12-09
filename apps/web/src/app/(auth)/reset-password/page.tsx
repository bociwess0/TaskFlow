import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ResetPasswordForm,
  ResetPasswordSkeleton,
} from "@/features/auth/components/reset-password-form";

export const metadata: Metadata = {
  title: "Reset Password",
};

// The form reads ?token=, which is known only at request time.
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordSkeleton />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
