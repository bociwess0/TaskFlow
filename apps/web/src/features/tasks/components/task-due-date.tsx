import { CalendarDays } from "lucide-react";
import { formatShortIsoDate } from "@/lib/format";
import { isTaskOverdue } from "@/lib/task-filters";
import { cn } from "@/lib/utils";
import type { Task } from "@/types/task";

interface TaskDueDateProps {
  task: Pick<Task, "dueDate" | "status">;
  className?: string;
}

/** Due date with a calendar icon, red when the task is overdue; nothing without a date. */
export function TaskDueDate({ task, className }: TaskDueDateProps) {
  if (!task.dueDate) {
    return null;
  }

  const isOverdue = isTaskOverdue(task);

  return (
    <p
      className={cn(
        "flex items-center gap-1.5 text-xs",
        isOverdue ? "font-medium text-danger" : "text-muted-foreground",
        className,
      )}
    >
      <CalendarDays className="size-3.5 shrink-0" aria-hidden />
      <span className="sr-only">{isOverdue ? "Overdue, due " : "Due "}</span>
      <time dateTime={task.dueDate}>{formatShortIsoDate(task.dueDate)}</time>
    </p>
  );
}
