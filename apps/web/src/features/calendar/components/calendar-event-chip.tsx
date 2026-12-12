import { Flag } from "lucide-react";
import Link from "next/link";
import { isTaskOverdue } from "@/lib/task-filters";
import { TASK_PRIORITY_BG_CLASS, TASK_PRIORITY_LABEL } from "@/lib/task-priority";
import { cn } from "@/lib/utils";
import type { CalendarEvent, TaskCalendarEvent } from "@/types/calendar";

/** Where an event opens: a task on its board with the details panel, a milestone's project. */
export function getCalendarEventHref(event: CalendarEvent): string {
  return event.kind === "task"
    ? `/projects/${event.projectId}/board?task=${encodeURIComponent(event.id)}`
    : `/projects/${event.projectId}`;
}

function taskClass(event: TaskCalendarEvent): string {
  if (event.status === "DONE") return "bg-muted text-muted-foreground line-through";
  if (isTaskOverdue({ dueDate: event.date, status: event.status })) {
    return "bg-danger/10 font-medium text-danger";
  }
  // The user's own tasks stand out from the rest of the project's tasks.
  return event.isMine ? "bg-primary/10 font-medium text-foreground" : "bg-muted text-foreground";
}

function describe(event: CalendarEvent): string {
  if (event.kind === "milestone") {
    return `Milestone ${event.title}, ${event.projectName}`;
  }
  const parts = [
    event.title,
    event.projectName,
    `${TASK_PRIORITY_LABEL[event.priority]} priority`,
    event.isMine ? "assigned to you" : null,
    event.status === "DONE"
      ? "done"
      : isTaskOverdue({ dueDate: event.date, status: event.status })
        ? "overdue"
        : null,
  ];
  return parts.filter(Boolean).join(", ");
}

interface CalendarEventChipProps {
  event: CalendarEvent;
  className?: string;
}

/**
 * A deadline as a small link: a task with a dot in its priority color (red when overdue, struck
 * through when done), a milestone with a flag.
 */
export function CalendarEventChip({ event, className }: CalendarEventChipProps) {
  return (
    <Link
      href={getCalendarEventHref(event)}
      title={`${event.title} · ${event.projectName}`}
      aria-label={describe(event)}
      className={cn(
        "flex min-w-0 items-center gap-1.5 rounded-md px-1.5 py-0.5 text-xs outline-none hover:brightness-95 focus-visible:ring-3 focus-visible:ring-ring/50",
        event.kind === "milestone"
          ? "bg-highlight/10 font-medium text-highlight-strong"
          : taskClass(event),
        className,
      )}
    >
      {event.kind === "milestone" ? (
        <Flag className="size-3 shrink-0 fill-current" aria-hidden />
      ) : (
        <span
          className={cn("size-2 shrink-0 rounded-full", TASK_PRIORITY_BG_CLASS[event.priority])}
          aria-hidden
        />
      )}
      <span className="truncate">{event.title}</span>
    </Link>
  );
}
