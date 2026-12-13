import { toIsoDate } from "@/lib/dates";
import { getProjectsInScope } from "@/lib/project-access";
import {
  countTasksByStatus,
  getDaysOverdue,
  getEstimatedVsActual,
  getHoursByMember,
  getOverdueTasksInPeriod,
  getTasksActiveInPeriod,
  getTasksByMember,
  getTasksCompletedInPeriod,
  summarizeTeamUtilization,
} from "@/lib/report-metrics";
import { getReportPeriodRange, isReportPeriod } from "@/lib/report-period";
import { getEntriesInRange, summarizeTimeEntries } from "@/lib/time-entries";
import { getTotalAllocation } from "@/lib/utilization";
import { ApiError } from "@/services/api-error";
import { getMockCurrentUser } from "@/services/auth-service";
import { mockAllocations } from "@/services/mock/allocations";
import { mockError, mockResponse } from "@/services/mock-response";
import { getMockUtilizationThresholds } from "@/services/organization-service";
import { findMockProject, listMockProjects } from "@/services/projects-service";
import { listMockTasks } from "@/services/tasks-service";
import { listMockUsers } from "@/services/team-service";
import { listMockTimeEntries } from "@/services/timesheets-service";
import type { Report, ReportParams, ReportScope } from "@/types/report";
import type { Role, UserSummary } from "@/types/user";

const REPORT_SCOPE: Record<Role, ReportScope> = {
  ADMIN: "organization",
  PROJECT_MANAGER: "managed-projects",
  TEAM_MEMBER: "personal",
};

/**
 * Report for a period (GET /reports?period=&projectId=). On the backend the ASP.NET Core
 * service calculates it (called only by NestJS, which checks access first); here the same pure
 * functions from lib/report-metrics.ts run in the mock.
 *
 * Scope by role (access matrix): an admin sees the whole organization, a project manager the
 * projects they lead, a team member a personal overview (their tasks and their logged time on
 * their projects). Archived projects are left out. Like the API: 400 for an unknown period,
 * 403 for a project outside the scope, 404 for an unknown project.
 */
export function getReport({ period, projectId }: ReportParams): Promise<Report> {
  if (!isReportPeriod(period)) {
    return mockError(new ApiError(400, "Unknown report period."));
  }

  const user = getMockCurrentUser();
  const scope = REPORT_SCOPE[user.role];
  const scoped = getProjectsInScope(user, listMockProjects()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  if (projectId && !scoped.some((project) => project.id === projectId)) {
    return findMockProject(projectId)
      ? mockError(new ApiError(403, "You can't see reports of this project."))
      : mockError(new ApiError(404, `Project ${projectId} not found`));
  }

  const inView = projectId ? scoped.filter((project) => project.id === projectId) : scoped;
  const projectIds = new Set(inView.map((project) => project.id));
  const isPersonal = scope === "personal";
  const range = getReportPeriodRange(period);
  const today = toIsoDate(new Date());

  const tasks = listMockTasks().filter(
    (task) => projectIds.has(task.projectId) && (!isPersonal || task.assignee?.id === user.id),
  );
  const activeTasks = getTasksActiveInPeriod(tasks, range);
  const entries = getEntriesInRange(listMockTimeEntries(), range).filter(
    (entry) => projectIds.has(entry.projectId) && (!isPersonal || entry.userId === user.id),
  );
  const time = summarizeTimeEntries(entries);
  const overdue = getOverdueTasksInPeriod(tasks, range, today);

  // Utilization: the user alone in a personal overview, every active user for an admin without
  // a project filter, otherwise the members of the projects in view.
  const memberIds = new Set(inView.flatMap((project) => project.members.map((m) => m.id)));
  const activeUsers = listMockUsers().filter((item) => item.status === "ACTIVE");
  const utilizationUsers = isPersonal
    ? [user]
    : scope === "organization" && !projectId
      ? activeUsers
      : activeUsers.filter((item) => memberIds.has(item.id));
  const allProjects = listMockProjects();
  const allocationTotals = utilizationUsers.map((item) =>
    getTotalAllocation(mockAllocations, allProjects, item.id, range),
  );

  const userSummaries: UserSummary[] = listMockUsers().map(({ id, name, avatarUrl }) => ({
    id,
    name,
    avatarUrl,
  }));
  const projectNames = new Map(inView.map((project) => [project.id, project.name]));

  return mockResponse({
    period,
    range,
    scope,
    projects: scoped.map(({ id, name }) => ({ id, name })),
    summary: {
      totalMinutes: time.totalMinutes,
      billableMinutes: time.billableMinutes,
      nonBillableMinutes: time.nonBillableMinutes,
      completedTasks: getTasksCompletedInPeriod(tasks, range).length,
      overdueTasks: overdue.length,
    },
    projectProgress: inView.map((project) => ({
      project: { id: project.id, name: project.name, status: project.status },
      progress: project.progress,
    })),
    tasksByStatus: countTasksByStatus(activeTasks),
    tasksByMember: getTasksByMember(activeTasks),
    hoursByMember: getHoursByMember(entries, userSummaries),
    estimatedVsActual: getEstimatedVsActual(inView, activeTasks, entries),
    utilization: summarizeTeamUtilization(allocationTotals, getMockUtilizationThresholds()),
    // Already oldest due date first, so the most days overdue come first.
    overdueTasks: overdue.flatMap((task) =>
      task.dueDate
        ? [
            {
              id: task.id,
              title: task.title,
              project: { id: task.projectId, name: projectNames.get(task.projectId) ?? "" },
              assignee: task.assignee,
              dueDate: task.dueDate,
              daysOverdue: getDaysOverdue(task.dueDate),
            },
          ]
        : [],
    ),
  });
}
