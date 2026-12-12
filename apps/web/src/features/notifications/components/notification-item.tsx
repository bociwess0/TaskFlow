"use client";

import {
  CircleAlert,
  Clock,
  FolderKanban,
  type LucideIcon,
  MessageSquare,
  Pencil,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRelativeTime } from "@/lib/format";
import { NOTIFICATION_TYPE_LABEL, NOTIFICATION_TYPE_TONE } from "@/lib/notifications";
import { STATUS_TONE_ICON_CLASS } from "@/lib/status-tone";
import { cn } from "@/lib/utils";
import type { Notification, NotificationType } from "@/types/notification";

const NOTIFICATION_TYPE_ICON: Record<NotificationType, LucideIcon> = {
  TASK_ASSIGNED: UserPlus,
  TASK_UPDATED: Pencil,
  COMMENT_ADDED: MessageSquare,
  DEADLINE_SOON: Clock,
  PROJECT_ACTIVITY: FolderKanban,
  OVERALLOCATION: CircleAlert,
};

interface NotificationItemProps {
  notification: Notification;
  /** Called when the notification is opened (it is then marked as read). */
  onOpen: (notification: Notification) => void;
}

/** One notification as a link: unread ones have a dot and stronger text. */
export function NotificationItem({ notification, onOpen }: NotificationItemProps) {
  const { type, title, message, link, createdAt, readAt } = notification;
  const isUnread = readAt === null;
  const Icon = NOTIFICATION_TYPE_ICON[type];

  return (
    <Link
      href={link}
      onClick={() => onOpen(notification)}
      className={cn(
        "flex items-start gap-3 px-4 py-4 transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset sm:px-6",
        isUnread && "bg-primary/5",
      )}
    >
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          STATUS_TONE_ICON_CLASS[NOTIFICATION_TYPE_TONE[type]],
        )}
      >
        <Icon className="size-4.5" role="img" aria-label={NOTIFICATION_TYPE_LABEL[type]} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className={cn("text-sm", isUnread ? "font-semibold" : "font-medium")}>{title}</p>
        <p className={cn("text-sm", isUnread ? "text-foreground" : "text-muted-foreground")}>
          {message}
        </p>
        <time dateTime={createdAt} className="text-xs text-muted-foreground">
          {formatRelativeTime(createdAt)}
        </time>
      </div>
      {isUnread && (
        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary">
          <span className="sr-only">Unread</span>
        </span>
      )}
    </Link>
  );
}

/** Mirrors NotificationItem while the list loads. */
export function NotificationItemSkeleton() {
  return (
    <div className="flex items-start gap-3 px-4 py-4 sm:px-6" aria-hidden>
      <Skeleton className="size-9 rounded-lg" />
      <div className="flex flex-1 flex-col gap-1.5">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-4 w-full max-w-md" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}
