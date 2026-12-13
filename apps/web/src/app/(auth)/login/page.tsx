import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm, LoginFormSkeleton } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "Sign In",
};

// The form reads ?next= (where to go after signing in), which is known only at request time.
export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFormSkeleton />}>
      <LoginForm />
    </Suspense>
  );
}
