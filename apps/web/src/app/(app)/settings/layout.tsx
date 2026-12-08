import type { ReactNode } from "react";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { SettingsNav, SettingsNavSkeleton } from "@/features/settings/components/settings-nav";

/** Settings pages: the section menu on the left (on top on mobile), the page's card on the right. */
export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <PageHeader title="Settings" description="Manage your account settings and preferences." />
      <div className="grid gap-6 md:grid-cols-[13rem_minmax(0,1fr)] md:items-start">
        {/* The active item depends on the pathname, which is request data. */}
        <Suspense fallback={<SettingsNavSkeleton />}>
          <SettingsNav />
        </Suspense>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
