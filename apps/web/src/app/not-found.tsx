import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { Brand } from "@/components/layout/brand";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthCard } from "@/features/auth/components/auth-card";
import { DEFAULT_SIGNED_IN_PATH, SESSION_COOKIE } from "@/lib/session";

export const metadata: Metadata = { title: "Page not found" };

/**
 * App-wide 404 in the look of the auth pages: logo above a centered card. Signed-in users go back
 * to the dashboard, signed-out users to sign in (the session cookie decides, like proxy.ts).
 */
export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-8 bg-muted/40 px-4 py-10 sm:px-6">
      <Brand variant="default" href={DEFAULT_SIGNED_IN_PATH} />
      <div className="flex w-full max-w-md flex-col gap-4">
        <AuthCard
          title="Page not found"
          description="The page you are looking for doesn't exist or has been moved."
        >
          <Suspense fallback={<Skeleton className="h-10 w-full" />}>
            <NotFoundAction />
          </Suspense>
        </AuthCard>
      </div>
    </main>
  );
}

async function NotFoundAction() {
  const hasSession = Boolean((await cookies()).get(SESSION_COOKIE)?.value);

  return (
    <Button className="h-10 w-full" asChild>
      {hasSession ? (
        <Link href={DEFAULT_SIGNED_IN_PATH}>Back to dashboard</Link>
      ) : (
        <Link href="/login">Go to sign in</Link>
      )}
    </Button>
  );
}
