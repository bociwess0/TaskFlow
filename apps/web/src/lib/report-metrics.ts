import { daysUntil } from "@/lib/format";
import { TASK_STATUSES } from "@/lib/task-status";
import { summarizeTimeEntries } from "@/lib/time-entries";
import { getUtilizationStatus } from "@/lib/utilization";
import type { Project } from "@/types/project";
import type {
  MemberHours,
  MemberTaskCounts,
  ProjectEstimate,
  ReportSummary,
  TaskStatusCounts,
  TeamUtilizationSummary,
} from "@/types/report";
import type { DateRange, UtilizationThresholds } from "@/types/resource";
import type { Task } from "@/types/task";
import type { TimeEntry } from "@/types/timesheet";
import type { UserSummary } from "@/types/user";

/*
 * Report calculations. On the backend the ASP.NET Core service does them; these pure functions
 * mirror it so mock reports behave the same (and are a good target for unit tests on both sides).
 */

const inRange = (date: string, range: DateRange) => date >= range.start && date <= range.end;

/**
 * Tasks the report looks at: created by the end of the period and not already done before it
 * started (a task finished earlier doesn't belong to this period's workload).
 */
export function getTasksActiveInPeriod<T extends Pick<Task, "createdAt" | "completedAt">>(
  tasks: T[],
  range: DateRange,
): T[] {
  return tasks.filter(
    (task) =>
      task.createdAt <= range.end && (task.completedAt === null || task.completedAt >= range.start),
  );
}

/** Tasks moved to DONE within the period. */
export function getTasksCompletedInPeriod<T extends Pick<Task, "completedAt">>(
  tasks: T[],
  range: DateRange,
): T[] {
  return tasks.filter((task) => task.completedAt !== null && inRange(task.completedAt, range));
}

/** Tasks due in the period, before today, that aren't done (most days overdue first). */
export function getOverdueTasksInPeriod<T extends Pick<Task, "dueDate" | "status">>(
  tasks: T[],
  range: DateRange,
  today: string,
): T[] {
  return tasks
    .filter(
      (task) =>
        task.status !== "DONE" &&
        task.dueDate !== null &&
        task.dueDate < today &&
        inRange(task.dueDate, range),
    )
    .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
}

/** Whole days since the due date; 1 for a task that was due yesterday. */
export function getDaysOverdue(dueDate: string, now: Date = new Date()): number {
  return Math.max(0, -daysUntil(dueDate, now));
}

export function countTasksByStatus(tasks: Pick<Task, "status">[]): TaskStatusCounts {
  const counts = Object.fromEntries(TASK_STATUSES.map((status) => [status, 0])) as TaskStatusCounts;
  for (const task of tasks) {
    counts[task.status] += 1;
  }
  return counts;
}

/** Assigned tasks by member and status, most tasks first; unassigned tasks are left out. */
export function getTasksByMember(tasks: Pick<Task, "status" | "assignee">[]): MemberTaskCounts[] {
  const byMember = new Map<string, { member: UserSummary; tasks: Pick<Task, "status">[] }>();
  for (const task of tasks) {
    if (!task.assignee) continue;
    const row = byMember.get(task.assignee.id) ?? { member: task.assignee, tasks: [] };
    row.tasks.push(task);
    byMember.set(task.assignee.id, row);
  }

  return [...byMember.values()]
    .map(({ member, tasks: memberTasks }) => ({
      member,
      counts: countTasksByStatus(memberTasks),
      total: memberTasks.length,
    }))
    .sort((a, b) => b.total - a.total || a.member.name.localeCompare(b.member.name));
}

/** Logged time by member (billable / non-billable), most time first; members without time left out. */
export function getHoursByMember(
  entries: Pick<TimeEntry, "userId" | "minutes" | "type">[],
  users: UserSummary[],
): MemberHours[] {
  return users
    .map((member) => {
      const summary = summarizeTimeEntries(entries.filter((entry) => entry.userId === member.id));
      return {
        member,
        billableMinutes: summary.billableMinutes,
        nonBillableMinutes: summary.nonBillableMinutes,
        totalMinutes: summary.totalMinutes,
      };
    })
    .filter((row) => row.totalMinutes > 0)
    .sort((a, b) => b.totalMinutes - a.totalMinutes || a.member.name.localeCompare(b.member.name));
}

/** Hours with one decimal, e.g. 90 minutes → 1.5. */
export function toHours(minutes: number): number {
  return Math.round(minutes / 6) / 10;
}

/**
 * Estimated hours (sum of task estimates) next to logged hours per project, by name. Projects
 * with neither are left out.
 */
export function getEstimatedVsActual(
  projects: Pick<Project, "id" | "name">[],
  tasks: Pick<Task, "projectId" | "estimatedHours">[],
  entries: Pick<TimeEntry, "projectId" | "minutes">[],
): ProjectEstimate[] {
  return projects
    .map((project) => ({
      project: { id: project.id, name: project.name },
      estimatedHours: tasks
        .filter((task) => task.projectId === project.id)
        .reduce((sum, task) => sum + (task.estimatedHours ?? 0), 0),
      actualHours: toHours(
        entries
          .filter((entry) => entry.projectId === project.id)
          .reduce((sum, entry) => sum + entry.minutes, 0),
      ),
    }))
    .filter((row) => row.estimatedHours > 0 || row.actualHours > 0)
    .sort((a, b) => a.project.name.localeCompare(b.project.name));
}

/**
 * Team utilization from each member's total allocation (%) in the period, as getTotalAllocation
 * calculates it: the rounded average and how many members are overallocated.
 */
export function summarizeTeamUtilization(
  totals: number[],
  thresholds: UtilizationThresholds,
): TeamUtilizationSummary {
  const sum = totals.reduce((total, percent) => total + percent, 0);
  return {
    memberCount: totals.length,
    averageAllocation: totals.length ? Math.round(sum / totals.length) : 0,
    overallocatedCount: totals.filter(
      (percent) => getUtilizationStatus(percent, thresholds) === "OVERALLOCATED",
    ).length,
  };
}

/** Share of billable time (%), rounded; null when nothing was logged. */
export function getBillableRate({
  totalMinutes,
  billableMinutes,
}: Pick<ReportSummary, "totalMinutes" | "billableMinutes">): number | null {
  return totalMinutes > 0 ? Math.round((billableMinutes / totalMinutes) * 100) : null;
}
