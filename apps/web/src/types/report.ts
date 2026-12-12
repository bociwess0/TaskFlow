import type { Project } from "@/types/project";
import type { DateRange } from "@/types/resource";
import type { TaskStatus } from "@/types/task";
import type { UserSummary } from "@/types/user";

export type ReportPeriod = "this-month" | "last-month" | "this-quarter" | "last-quarter";

/**
 * Whose data the report covers (access matrix): the whole organization for an admin, the led
 * projects for a project manager, the user's own work for a team member.
 */
export type ReportScope = "organization" | "managed-projects" | "personal";

export interface ReportSummary {
  /** Logged minutes in the period. */
  totalMinutes: number;
  billableMinutes: number;
  nonBillableMinutes: number;
  /** Tasks moved to DONE in the period. */
  completedTasks: number;
  /** Tasks due in the period, before today, that aren't done. */
  overdueTasks: number;
}

export interface ProjectProgressItem {
  project: Pick<Project, "id" | "name" | "status">;
  /** 0–100. */
  progress: number;
}

export type TaskStatusCounts = Record<TaskStatus, number>;

export interface MemberTaskCounts {
  member: UserSummary;
  counts: TaskStatusCounts;
  total: number;
}

export interface MemberHours {
  member: UserSummary;
  billableMinutes: number;
  nonBillableMinutes: number;
  totalMinutes: number;
}

export interface ProjectEstimate {
  project: Pick<Project, "id" | "name">;
  /** Sum of the estimates of the project's tasks in the report. */
  estimatedHours: number;
  /** Hours logged on the project in the period, one decimal. */
  actualHours: number;
}

export interface TeamUtilizationSummary {
  /** Active members in scope. */
  memberCount: number;
  /** Average of their peak weekly allocation (%) in the period, rounded. */
  averageAllocation: number;
  overallocatedCount: number;
}

export interface OverdueTaskItem {
  id: string;
  title: string;
  project: Pick<Project, "id" | "name">;
  assignee: UserSummary | null;
  /** ISO date (YYYY-MM-DD). */
  dueDate: string;
  daysOverdue: number;
}

/**
 * Report for a period (GET /reports?period=&projectId=). On the backend the ASP.NET Core
 * service calculates it; NestJS checks access and returns the result.
 */
export interface Report {
  period: ReportPeriod;
  range: DateRange;
  scope: ReportScope;
  /** Projects in the user's scope, by name, for the project filter. */
  projects: Pick<Project, "id" | "name">[];
  summary: ReportSummary;
  /** By name; not archived. */
  projectProgress: ProjectProgressItem[];
  /** Tasks active in the period by their current status. */
  tasksByStatus: TaskStatusCounts;
  /** Assigned tasks by member, most first; unassigned tasks are left out. */
  tasksByMember: MemberTaskCounts[];
  /** Logged time by member, most first. */
  hoursByMember: MemberHours[];
  /** Projects with an estimate or logged time, by name. */
  estimatedVsActual: ProjectEstimate[];
  utilization: TeamUtilizationSummary;
  /** Most days overdue first. */
  overdueTasks: OverdueTaskItem[];
}

export interface ReportParams {
  period: ReportPeriod;
  /** Only this project; every project in scope when left out. */
  projectId?: string;
}
