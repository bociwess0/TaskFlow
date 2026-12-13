import type { Priority, TaskStatus } from "@/types/task";
import type { UserSummary } from "@/types/user";

export interface StatTrend {
  /** Signed change compared to the previous period. */
  change: number;
  unit: "count" | "percent";
  /** Period description, e.g. "this month", "from last week". */
  label?: string;
}

export interface DashboardStat {
  value: number;
  /** Only when there is data to compare with. */
  trend?: StatTrend;
}

export interface DashboardStats {
  activeProjects: DashboardStat;
  openTasks: DashboardStat;
  teamMembers: DashboardStat;
  /**
   * The signed-in user's logged minutes in the current week so far; the trend (in percent)
   * compares them with the same days of last week, and is missing while the week has none.
   */
  minutesThisWeek: DashboardStat;
}

export interface ProjectProgressPoint {
  /** Month start as ISO date (YYYY-MM-DD). */
  month: string;
  /** Tasks moved to Done in the month. */
  completed: number;
  /** Tasks open (not done) at the end of the month; for the current month, today. */
  inProgress: number;
}

export type TaskDistribution = Record<TaskStatus, number>;

export interface ActivityItem {
  id: string;
  actor: UserSummary;
  /** Action text, e.g. "completed a task", "commented on". */
  action: string;
  target?: {
    name: string;
    href: string;
  };
  createdAt: string;
}

export interface UpcomingDeadline {
  id: string;
  title: string;
  projectName: string;
  priority: Priority;
  dueDate: string;
}
