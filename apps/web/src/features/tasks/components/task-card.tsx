import { CircleCheck, Flag, UserRound } from "lucide-react";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Card } from "@/components/ui/card";
import { TaskDueDate } from "@/features/tasks/components/task-due-date";
import { TaskLabels } from "@/features/tasks/components/task-labels";
import { TASK_PRIORITY_LABEL, TASK_PRIORITY_TEXT_CLASS } from "@/lib/task-priority";
import { cn } from "@/lib/utils";
import type { Task } from "@/types/task";

/** Only high priorities get a flag, so the board stays calm. */
const FLAGGED_PRIORITIES = new Set<Task["priority"]>(["HIGH", "URGENT"]);

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  return (
    <Card className="px-4 [--card-spacing:--spacing(4)]">
      <div className="flex flex-col gap-3">
        <h3 className="text-sm leading-snug font-semibold">{task.title}</h3>

        <TaskLabels labels={task.labels} />

        <div className="flex items-center justify-between gap-2">
          <TaskDue task={task} />
          <div className="flex items-center gap-2">
            {FLAGGED_PRIORITIES.has(task.priority) && (
              <Flag
                className={cn("size-4 fill-current", TASK_PRIORITY_TEXT_CLASS[task.priority])}
                role="img"
                aria-label={`${TASK_PRIORITY_LABEL[task.priority]} priority`}
              />
            )}
            <TaskAssignee assignee={task.assignee} />
          </div>
        </div>
      </div>
    </Card>
  );
}

function TaskDue({ task }: TaskCardProps) {
  if (task.status === "DONE") {
    return <CircleCheck className="size-4 text-success" role="img" aria-label="Completed" />;
  }

  // An empty span keeps the flag and avatar on the right.
  return task.dueDate ? <TaskDueDate task={task} /> : <span />;
}

function TaskAssignee({ assignee }: Pick<Task, "assignee">) {
  if (!assignee) {
    return (
      <span
        role="img"
        aria-label="Unassigned"
        className="flex size-6 items-center justify-center rounded-full border border-dashed border-muted-foreground/50 text-muted-foreground"
      >
        <UserRound className="size-3.5" aria-hidden />
      </span>
    );
  }

  return (
    <span title={assignee.name} className="flex">
      <span className="sr-only">Assigned to {assignee.name}</span>
      <UserAvatar user={assignee} size="sm" />
    </span>
  );
}
