import { compareCalendarEvents, getMonthRange, isMonth } from "@/lib/calendar";
import { getProjectsInScope } from "@/lib/project-access";
import { ApiError } from "@/services/api-error";
import { getMockCurrentUser } from "@/services/auth-service";
import { mockError, mockResponse } from "@/services/mock-response";
import { findMockProject, listMockMilestones, listMockProjects } from "@/services/projects-service";
import { listMockTasks } from "@/services/tasks-service";
import type { CalendarEvent, CalendarMonth, CalendarParams } from "@/types/calendar";

/**
 * Task and milestone deadlines in one month (GET /calendar?month=YYYY-MM&projectId=), in the
 * user's scope: the whole organization for an admin, led projects for a PM, and for a team
 * member the projects they are on (all their tasks, with their own marked). Archived projects are
 * left out. Like the API: 400 for an invalid month, 403 for a project outside the scope, 404 for
 * an unknown project.
 */
export function getCalendarEvents({ month, projectId }: CalendarParams): Promise<CalendarMonth> {
  if (!isMonth(month)) {
    return mockError(new ApiError(400, "month must be YYYY-MM."));
  }

  const user = getMockCurrentUser();
  const scoped = getProjectsInScope(user, listMockProjects()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  if (projectId && !scoped.some((project) => project.id === projectId)) {
    return findMockProject(projectId)
      ? mockError(new ApiError(403, "You can't see the calendar of this project."))
      : mockError(new ApiError(404, `Project ${projectId} not found`));
  }

  const inView = projectId ? scoped.filter((project) => project.id === projectId) : scoped;
  const projectNames = new Map(inView.map((project) => [project.id, project.name]));
  const { start, end } = getMonthRange(month);
  const inMonth = (date: string) => date >= start && date <= end;

  const taskEvents = listMockTasks().flatMap((task): CalendarEvent[] => {
    const projectName = projectNames.get(task.projectId);
    if (!projectName || !task.dueDate || !inMonth(task.dueDate)) return [];
    return [
      {
        kind: "task",
        id: task.id,
        date: task.dueDate,
        title: task.title,
        projectId: task.projectId,
        projectName,
        priority: task.priority,
        status: task.status,
        isMine: task.assignee?.id === user.id,
      },
    ];
  });

  const milestoneEvents = listMockMilestones().flatMap((milestone): CalendarEvent[] => {
    const projectName = projectNames.get(milestone.projectId);
    if (!projectName || !inMonth(milestone.dueDate)) return [];
    return [
      {
        kind: "milestone",
        id: milestone.id,
        date: milestone.dueDate,
        title: milestone.name,
        projectId: milestone.projectId,
        projectName,
        status: milestone.status,
      },
    ];
  });

  return mockResponse({
    month,
    projects: scoped.map(({ id, name }) => ({ id, name })),
    events: [...milestoneEvents, ...taskEvents].sort(compareCalendarEvents),
  });
}
