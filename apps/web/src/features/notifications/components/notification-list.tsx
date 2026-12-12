"use client";

import { BellOff, CheckCheck } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  NotificationItem,
  NotificationItemSkeleton,
} from "@/features/notifications/components/notification-item";
import { useMarkNotificationRead } from "@/features/notifications/hooks/use-mark-notifications-read";
import { useNotificationFilter } from "@/features/notifications/hooks/use-notification-filter";
import { useNotifications } from "@/features/notifications/hooks/use-notifications";
import { useUnreadNotificationCount } from "@/hooks/use-unread-notification-count";
import { groupNotificationsByDay, NOTIFICATION_GROUP_LABEL } from "@/lib/notifications";
import { cn } from "@/lib/utils";
import type { Notification, NotificationFilter } from "@/types/notification";

// Line tabs in the primary color, the same as on Resources and Timesheets.
const TRIGGER_CLASS = "flex-none px-3 data-active:text-primary after:bg-primary";
const SKELETON_ITEMS = 4;

/** All / Unread tabs (in ?filter=) and the notifications grouped by day. */
export function NotificationList() {
  const { filter, setFilter } = useNotificationFilter();
  const { data: unreadCount = 0 } = useUnreadNotificationCount();

  return (
    <Tabs
      value={filter}
      onValueChange={(value) => setFilter(value === "unread" ? "unread" : "all")}
      className="gap-4"
    >
      <TabsList variant="line" className="w-full justify-start rounded-none border-b">
        <TabsTrigger value="all" className={TRIGGER_CLASS}>
          All
        </TabsTrigger>
        <TabsTrigger value="unread" className={TRIGGER_CLASS}>
          Unread{unreadCount > 0 && ` (${unreadCount})`}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="all">
        <NotificationGroups filter="all" />
      </TabsContent>
      <TabsContent value="unread">
        <NotificationGroups filter="unread" />
      </TabsContent>
    </Tabs>
  );
}

function NotificationGroups({ filter }: { filter: NotificationFilter }) {
  const { data, isPending, isError, isPlaceholderData, refetch } = useNotifications(filter);
  const markRead = useMarkNotificationRead();

  const openNotification = (notification: Notification) => {
    if (notification.readAt === null) {
      markRead.mutate(notification.id);
    }
  };

  if (isPending) {
    return <NotificationGroupsSkeleton />;
  }

  if (isError) {
    return (
      <Card className="py-12">
        <ErrorState message="Could not load notifications." onRetry={() => refetch()} />
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card className="py-12">
        {filter === "unread" ? (
          <EmptyState icon={CheckCheck} message="You're all caught up" />
        ) : (
          <EmptyState icon={BellOff} message="No notifications yet" />
        )}
      </Card>
    );
  }

  return (
    <div
      className={cn("flex flex-col gap-6 transition-opacity", isPlaceholderData && "opacity-60")}
      aria-busy={isPlaceholderData}
    >
      {groupNotificationsByDay(data).map((group) => (
        <section key={group.key} aria-labelledby={`notifications-${group.key}`}>
          <h2
            id={`notifications-${group.key}`}
            className="mb-2 text-sm font-medium text-muted-foreground"
          >
            {NOTIFICATION_GROUP_LABEL[group.key]}
          </h2>
          <Card className="gap-0 overflow-hidden py-0">
            <ul className="divide-y">
              {group.items.map((notification) => (
                <li key={notification.id}>
                  <NotificationItem notification={notification} onOpen={openNotification} />
                </li>
              ))}
            </ul>
          </Card>
        </section>
      ))}
    </div>
  );
}

function NotificationGroupsSkeleton() {
  return (
    <div className="flex flex-col gap-2" aria-busy="true" aria-label="Loading notifications">
      <Skeleton className="h-4 w-12" />
      <Card className="gap-0 divide-y py-0">
        {Array.from({ length: SKELETON_ITEMS }, (_, index) => (
          <NotificationItemSkeleton key={index} />
        ))}
      </Card>
    </div>
  );
}

/** Shown until search params are known: the tabs and a loading list. */
export function NotificationListSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex h-8 items-center gap-4 border-b">
        <Skeleton className="h-4 w-8" />
        <Skeleton className="h-4 w-16" />
      </div>
      <NotificationGroupsSkeleton />
    </div>
  );
}
