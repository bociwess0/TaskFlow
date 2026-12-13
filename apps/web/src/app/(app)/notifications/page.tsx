import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { MarkAllReadButton } from "@/features/notifications/components/mark-all-read-button";
import {
  NotificationList,
  NotificationListSkeleton,
} from "@/features/notifications/components/notification-list";

export const metadata: Metadata = {
  title: "Notifications",
};

export default function NotificationsPage() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <PageHeader
        title="Notifications"
        description="Updates on your tasks, projects and team."
        actions={<MarkAllReadButton />}
      />
      {/* The tabs read ?filter=, which is only known at request time. */}
      <Suspense fallback={<NotificationListSkeleton />}>
        <NotificationList />
      </Suspense>
    </div>
  );
}
