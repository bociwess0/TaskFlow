import {
  getWeekBefore,
  getMonthlyTaskProgress,
  getRecentActivity as getActivityItems,
  getTasksOpenOn,
  getTrend,
  getUpcomingDeadlineTasks,
  getWeekToDateRanges,
  getWeekToDateTrend,
} from "@/lib/dashboard-metrics";
import { toIsoDate } from "@/lib/dates";
import { getProjectsInScope } from "@/lib/project-access";
import { countTasksByStatus } from "@/lib/report-metrics";
import { getEntriesInRange, summarizeTimeEntries } from "@/lib/time-entries";
import { ALLOCATING_PROJECT_STATUSES } from "@/lib/utilization";
import { getMockCurrentUser } from "@/services/auth-service";
import { mockResponse } from "@/services/mock-response";
import { listMockProjects } from "@/services/projects-service";
import { listMockComments, listMockTasks } from "@/services/tasks-service";
import { listMockUsers } from "@/services/team-service";
import { listMockTimeEntries } from "@/services/timesheets-service";
import type {
  ActivityItem,
  DashboardStats,
  ProjectProgressPoint,
  TaskDistribution,
  UpcomingDeadline,
} from "@/types/dashboard";
import type { DateRange } from "@/types/resource";

/*
 * Dashboard (GET /dashboard/...) from mock projects, tasks, comments and time entries, in the
 * scope of the signed-in user's role (access matrix): an admin sees the whole organization, a
 * project manager the projects they lead, a team member the projects they are on, with the
 * tasks assigned to them. Archived projects are left out.
 */

const PROGRESS_MONTHS = 6;
const DEADLINE_LIMIT = 3;
const ACTIVITY_LIMIT = 5;

const today = () => toIsoDate(new Date());

function getScope() {
  const user = getMockCurrentUser();
  const projects = getProjectsInScope(user, listMockProjects());
  const projectIds = new Set(projects.map((project) => project.id));
  const isPersonal = user.role === "TEAM_MEMBER";
  const tasks = listMockTasks().filter(
    (task) => projectIds.has(task.projectId) && (!isPersonal || task.assignee?.id === user.id),
  );
  return { user, projects, projectIds, tasks };
}

/** Minutes the user logged in the date range. */
function getUserMinutes(userId: string, range: DateRange): number {
  const entries = getEntriesInRange(listMockTimeEntries(), range).filter(
    (entry) => entry.userId === userId,
  );
  return summarizeTimeEntries(entries).totalMinutes;
}

export function getDashboardStats(): Promise<DashboardStats> {
  const { user, projects, tasks } = getScope();
  const now = today();
  const currentMonth = now.slice(0, 7);

  const activeProjects = projects.filter((project) =>
    ALLOCATING_PROJECT_STATUSES.includes(project.status),
  );
  const newThisMonth = activeProjects.filter((project) =>
    project.createdAt.startsWith(currentMonth),
  ).length;

  const openNow = getTasksOpenOn(tasks, now).length;
  const openWeekAgo = getTasksOpenOn(tasks, getWeekBefore(now)).length;

  // Admin: every active user; otherwise the members of the projects in scope.
  const memberIds = new Set(projects.flatMap((project) => project.members.map((m) => m.id)));
  const teamMembers = listMockUsers().filter(
    (item) => item.status === "ACTIVE" && (user.role === "ADMIN" || memberIds.has(item.id)),
  ).length;

  // This week so far against the same days of last week, not the whole of last week.
  const weeks = getWeekToDateRanges(now);
  const minutesThisWeek = getUserMinutes(user.id, weeks.current);
  const minutesLastWeek = getUserMinutes(user.id, weeks.previous);

  return mockResponse({
    activeProjects: {
      value: activeProjects.length,
      trend:
        newThisMonth > 0 ? { change: newThisMonth, unit: "count", label: "this month" } : undefined,
    },
    openTasks: { value: openNow, trend: getTrend(openNow, openWeekAgo, "count", "from last week") },
    teamMembers: { value: teamMembers },
    minutesThisWeek: {
      value: minutesThisWeek,
      trend: getWeekToDateTrend(minutesThisWeek, minutesLastWeek),
    },
  });
}

export function getProjectProgress(): Promise<ProjectProgressPoint[]> {
  const { tasks } = getScope();
  return mockResponse(getMonthlyTaskProgress(tasks, PROGRESS_MONTHS, today()));
}

export function getTaskDistribution(): Promise<TaskDistribution> {
  const { tasks } = getScope();
  return mockResponse(countTasksByStatus(tasks));
}

export function getRecentActivity(): Promise<ActivityItem[]> {
  const { projects, projectIds } = getScope();
  // Activity covers the whole projects in scope, also for a team member (their team's work).
  const projectTasks = listMockTasks().filter((task) => projectIds.has(task.projectId));
  const taskIds = new Set(projectTasks.map((task) => task.id));
  return mockResponse(
    getActivityItems({
      projects,
      tasks: projectTasks,
      comments: listMockComments().filter((comment) => taskIds.has(comment.taskId)),
      users: listMockUsers().map(({ id, name, avatarUrl }) => ({ id, name, avatarUrl })),
      limit: ACTIVITY_LIMIT,
    }),
  );
}

export function getUpcomingDeadlines(): Promise<UpcomingDeadline[]> {
  const { projects, tasks } = getScope();
  const projectNames = new Map(projects.map((project) => [project.id, project.name]));
  return mockResponse(
    getUpcomingDeadlineTasks(tasks, today(), DEADLINE_LIMIT).map((task) => ({
      id: task.id,
      title: task.title,
      projectName: projectNames.get(task.projectId) ?? "",
      priority: task.priority,
      // Due dates are always set here (filtered above).
      dueDate: task.dueDate ?? "",
    })),
  );
}
