import { addMonths, getMonthRange, toMonth } from "@/lib/calendar";
import { addDays, addWeeks, getWeekStart, parseIsoDate, toIsoDate } from "@/lib/dates";
import { getTasksCompletedInPeriod } from "@/lib/report-metrics";
import { compareByDueDate } from "@/lib/task-filters";
import type { ActivityItem, ProjectProgressPoint, StatTrend } from "@/types/dashboard";
import type { Project } from "@/types/project";
import type { DateRange } from "@/types/resource";
import type { Task, TaskComment } from "@/types/task";

/*
 * Dashboard numbers from projects, tasks and time entries. On the backend NestJS (with the
 * ASP.NET Core service for the calculations) returns them; the mock runs the same functions.
 * Dates are ISO dates (YYYY-MM-DD); timestamps are cut to their date.
 */

const toDate = (value: string) => value.slice(0, 10);

/** Tasks that were open on the date: created by then and not done by then. */
export function getTasksOpenOn<T extends Pick<Task, "createdAt" | "completedAt" | "status">>(
  tasks: T[],
  isoDate: string,
): T[] {
  return tasks.filter(
    (task) =>
      toDate(task.createdAt) <= isoDate &&
      (task.completedAt === null ? task.status !== "DONE" : toDate(task.completedAt) > isoDate),
  );
}

/**
 * Change in a number from the previous period, or undefined when there is nothing to compare:
 * no change, or a percent change from zero.
 */
export function getTrend(
  current: number,
  previous: number,
  unit: StatTrend["unit"],
  label?: string,
): StatTrend | undefined {
  if (unit === "percent") {
    if (previous === 0) return undefined;
    const change = Math.round(((current - previous) / previous) * 100);
    return change === 0 ? undefined : { change, unit, label };
  }
  const change = current - previous;
  return change === 0 ? undefined : { change, unit, label };
}

/**
 * Tasks per month for the last `months` months, oldest first: completed in the month, and open
 * (in progress, not done) at the end of the month; for the current month, today.
 */
export function getMonthlyTaskProgress(
  tasks: Pick<Task, "createdAt" | "completedAt" | "status">[],
  months: number,
  today: string,
): ProjectProgressPoint[] {
  const currentMonth = toMonth(parseIsoDate(today));
  return Array.from({ length: months }, (_, index) => {
    const month = addMonths(currentMonth, index - months + 1);
    const range = getMonthRange(month);
    const end = range.end < today ? range.end : today;
    return {
      month: range.start,
      completed: getTasksCompletedInPeriod(tasks, { start: range.start, end }).length,
      inProgress: getTasksOpenOn(tasks, end).length,
    };
  });
}

/** Open tasks due today or later, nearest due date first. */
export function getUpcomingDeadlineTasks<T extends Task>(tasks: T[], today: string, limit: number) {
  return tasks
    .filter((task) => task.status !== "DONE" && task.dueDate !== null && task.dueDate >= today)
    .sort(compareByDueDate)
    .slice(0, limit);
}

/** The date a week before. */
export function getWeekBefore(isoDate: string): string {
  return toIsoDate(addDays(parseIsoDate(isoDate), -7));
}

/**
 * The current week up to today and the same part of last week, for a fair comparison: on a
 * Wednesday, Monday–Wednesday of this week and Monday–Wednesday of last week.
 */
export function getWeekToDateRanges(today: string): { current: DateRange; previous: DateRange } {
  const start = getWeekStart(today);
  return {
    current: { start, end: today },
    previous: { start: addWeeks(start, -1), end: addWeeks(today, -1) },
  };
}

/**
 * Change in logged time from the same part of last week. None while nothing is logged this
 * week yet: early in the week "down 100%" says nothing useful.
 */
export function getWeekToDateTrend(
  currentMinutes: number,
  previousMinutes: number,
): StatTrend | undefined {
  return currentMinutes > 0
    ? getTrend(currentMinutes, previousMinutes, "percent", "from this time last week")
    : undefined;
}

type ActivityProject = Pick<Project, "id" | "name" | "createdAt" | "managerId">;
type ActivityTask = Pick<Task, "id" | "projectId" | "title" | "assignee" | "completedAt">;

const taskHref = (task: Pick<Task, "id" | "projectId">) =>
  `/projects/${task.projectId}/board?task=${encodeURIComponent(task.id)}`;

/**
 * Latest events, newest first: comments, completed tasks and new projects. Stands in for the
 * ActivityLog of the spec until the backend records every action.
 */
export function getRecentActivity({
  projects,
  tasks,
  comments,
  users,
  limit,
}: {
  projects: ActivityProject[];
  tasks: ActivityTask[];
  comments: Pick<TaskComment, "id" | "taskId" | "author" | "createdAt">[];
  users: ActivityItem["actor"][];
  limit: number;
}): ActivityItem[] {
  const tasksById = new Map(tasks.map((task) => [task.id, task]));
  const usersById = new Map(users.map((user) => [user.id, user]));

  const commented = comments.flatMap((comment): ActivityItem[] => {
    const task = tasksById.get(comment.taskId);
    return task
      ? [
          {
            id: `comment-${comment.id}`,
            actor: comment.author,
            action: "commented on",
            target: { name: task.title, href: taskHref(task) },
            createdAt: comment.createdAt,
          },
        ]
      : [];
  });
  const completed = tasks.flatMap((task): ActivityItem[] =>
    task.completedAt && task.assignee
      ? [
          {
            id: `done-${task.id}`,
            actor: task.assignee,
            action: "completed",
            target: { name: task.title, href: taskHref(task) },
            createdAt: task.completedAt,
          },
        ]
      : [],
  );
  const created = projects.flatMap((project): ActivityItem[] => {
    const manager = project.managerId ? usersById.get(project.managerId) : undefined;
    return manager
      ? [
          {
            id: `project-${project.id}`,
            actor: manager,
            action: "created a new project",
            target: { name: project.name, href: `/projects/${project.id}` },
            createdAt: project.createdAt,
          },
        ]
      : [];
  });

  return [...commented, ...completed, ...created]
    .sort((a, b) => toTime(b.createdAt) - toTime(a.createdAt))
    .slice(0, limit);
}

/** A date (local midnight) or timestamp in milliseconds, for sorting. */
function toTime(value: string): number {
  return value.length === 10 ? parseIsoDate(value).getTime() : new Date(value).getTime();
}
