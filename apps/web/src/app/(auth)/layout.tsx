import type { ReactNode } from "react";
import { Brand } from "@/components/layout/brand";
import { MountainIllustration } from "@/features/auth/components/mountain-illustration";

/**
 * Sign-in and the other public pages: a panel with the message and the mountain illustration
 * on the left (hidden on mobile, where only the logo stays above the card), the card on the right.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh bg-muted/40">
      <aside className="relative hidden w-1/2 max-w-2xl flex-col overflow-hidden bg-background lg:flex">
        <div className="relative z-10 flex flex-col gap-16 px-12 pt-12">
          <Brand variant="default" href="/login" />
          <div className="flex max-w-md flex-col gap-4">
            <h1 className="text-4xl font-bold tracking-tight">Turn ideas into real progress</h1>
            <p className="text-lg text-muted-foreground">
              Plan projects, manage resources and build amazing things together.
            </p>
          </div>
        </div>
        <MountainIllustration className="absolute inset-x-0 bottom-0 h-3/5" />
        <p className="absolute bottom-10 left-12 z-10 text-sm font-medium text-muted-foreground">
          Projects <span aria-hidden>•</span> People <span aria-hidden>•</span> Progress
        </p>
      </aside>
      <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-10 sm:px-6">
        <div className="lg:hidden">
          <Brand variant="default" href="/login" />
        </div>
        <div className="flex w-full max-w-md flex-col gap-4">{children}</div>
      </main>
    </div>
  );
}
