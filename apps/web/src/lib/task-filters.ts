import { daysUntil } from "@/lib/format";
import type {
  MyTaskFilters,
  MyTaskStatusFilter,
  Task,
  TaskDueFilter,
  TaskFilters,
} from "@/types/task";

/** Assignee filter value for tasks without an assignee. */
export const UNASSIGNED_FILTER = "unassigned";

/** "Due this week" means due today or within the next 7 days. */
const DUE_SOON_DAYS = 7;

export const TASK_DUE_FILTERS: TaskDueFilter[] = ["overdue", "week", "none"];

export const TASK_DUE_FILTER_LABEL: Record<TaskDueFilter, string> = {
  overdue: "Overdue",
  week: "Due this week",
  none: "No due date",
};

type DueTask = Pick<Task, "dueDate" | "status">;

/** Past its due date and not done; the red date on the card and in tables. */
export function isTaskOverdue(task: DueTask, now: Date = new Date()): boolean {
  return task.status !== "DONE" && task.dueDate !== null && daysUntil(task.dueDate, now) < 0;
}

function matchesDue(task: DueTask, filter: TaskDueFilter): boolean {
  if (filter === "none") {
    return task.dueDate === null;
  }
  if (task.dueDate === null) {
    return false;
  }
  if (filter === "overdue") {
    return isTaskOverdue(task);
  }
  const days = daysUntil(task.dueDate);
  return days >= 0 && days <= DUE_SOON_DAYS;
}

/** Nearest due date first, tasks without one last; then by title. */
export function compareByDueDate(
  a: Pick<Task, "dueDate" | "title">,
  b: Pick<Task, "dueDate" | "title">,
): number {
  if (a.dueDate !== b.dueDate) {
    if (a.dueDate === null) return 1;
    if (b.dueDate === null) return -1;
    return a.dueDate.localeCompare(b.dueDate);
  }
  return a.title.localeCompare(b.title);
}

/** My Tasks order: open tasks first, done tasks last; within each group by due date. */
export function compareMyTasks(
  a: Pick<Task, "dueDate" | "title" | "status">,
  b: Pick<Task, "dueDate" | "title" | "status">,
): number {
  const byDone = Number(a.status === "DONE") - Number(b.status === "DONE");
  return byDone || compareByDueDate(a, b);
}

/** Without a status filter only open tasks match; "all" matches every status. */
function matchesMyTaskStatus(task: Pick<Task, "status">, filter: MyTaskStatusFilter | undefined) {
  if (!filter) {
    return task.status !== "DONE";
  }
  return filter === "all" || task.status === filter;
}

/**
 * My Tasks filters (GET /tasks/me): every given filter must match, and without a status done
 * tasks are left out. The mock service and the API apply the same rules.
 */
export function filterMyTasks<T extends Task>(
  tasks: T[],
  { q, status, priority, projectId, due }: MyTaskFilters,
): T[] {
  const search = q?.trim().toLowerCase();

  return tasks.filter(
    (task) =>
      (!search || task.title.toLowerCase().includes(search)) &&
      matchesMyTaskStatus(task, status) &&
      (!priority || task.priority === priority) &&
      (!projectId || task.projectId === projectId) &&
      (!due || matchesDue(task, due)),
  );
}

export function hasActiveMyTaskFilters({ q, status, priority, projectId, due }: MyTaskFilters) {
  return Boolean(q || status || priority || projectId || due);
}

export function hasActiveTaskFilters({ q, assignee, label, due }: TaskFilters): boolean {
  return Boolean(q) || assignee.length > 0 || label.length > 0 || due.length > 0;
}

/** Filters already loaded tasks; the order stays the same. */
export function filterTasks(tasks: Task[], { q, assignee, label, due }: TaskFilters): Task[] {
  const search = q?.trim().toLowerCase();

  return tasks.filter(
    (task) =>
      (!search ||
        task.title.toLowerCase().includes(search) ||
        task.description.toLowerCase().includes(search)) &&
      (assignee.length === 0 || assignee.includes(task.assignee?.id ?? UNASSIGNED_FILTER)) &&
      (label.length === 0 || task.labels.some((item) => label.includes(item))) &&
      (due.length === 0 || due.some((filter) => matchesDue(task, filter))),
  );
}
