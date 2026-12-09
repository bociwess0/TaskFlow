import { addDays, getWeekStart, isIsoDate, parseIsoDate, toIsoDate } from "@/lib/dates";
import { canSeeTeamTimesheets, getManagedProjects } from "@/lib/project-access";
import { getLoggedMinutes, validateTimeEntry } from "@/lib/time-entry-rules";
import { getTotalAllocation } from "@/lib/utilization";
import { ApiError } from "@/services/api-error";
import { getMockCurrentUser } from "@/services/auth-service";
import { mockAllocations } from "@/services/mock/allocations";
import { mockTimeEntries } from "@/services/mock/time-entries";
import { mockError, mockResponse } from "@/services/mock-response";
import { findMockProject, listMockProjects } from "@/services/projects-service";
import { findMockTask } from "@/services/tasks-service";
import { listMockUsers } from "@/services/team-service";
import type {
  MyTimesheetParams,
  TeamMemberWeek,
  TeamTimesheetParams,
  TeamTimesheetWeek,
  TimeEntry,
  TimeEntryInput,
  TimeEntryListItem,
  TimesheetSummary,
  TimesheetWeek,
} from "@/types/timesheet";

/** Entries on the "server"; mutations change this list. */
let timeEntries: TimeEntry[] = [...mockTimeEntries];
let nextEntryNumber = timeEntries.length + 1;

function toListItem(entry: TimeEntry): TimeEntryListItem {
  return {
    ...entry,
    projectName: findMockProject(entry.projectId)?.name ?? "",
    taskTitle: entry.taskId ? (findMockTask(entry.taskId)?.title ?? null) : null,
  };
}

/** Number part of an id like "te-12", so entries of one day keep the order they were logged in. */
function entryNumber(entry: TimeEntry): number {
  return Number(entry.id.split("-").at(-1));
}

/** Newest date first; on the same day the last logged entry first. */
function compareNewestFirst(a: TimeEntry, b: TimeEntry): number {
  return b.date.localeCompare(a.date) || entryNumber(b) - entryNumber(a);
}

const WEEK_START_ERROR = "weekStart must be a Monday (YYYY-MM-DD).";

function isWeekStart(value: string): boolean {
  return isIsoDate(value) && getWeekStart(value) === value;
}

/** Sunday of the week that starts on the given Monday. */
function getWeekEnd(weekStart: string): string {
  return toIsoDate(addDays(parseIsoDate(weekStart), 6));
}

function getSummary(entries: TimeEntry[]): TimesheetSummary {
  const minutesOf = (list: TimeEntry[]) => list.reduce((sum, entry) => sum + entry.minutes, 0);

  return {
    totalMinutes: minutesOf(entries),
    billableMinutes: minutesOf(entries.filter((entry) => entry.type === "BILLABLE")),
    nonBillableMinutes: minutesOf(entries.filter((entry) => entry.type === "NON_BILLABLE")),
    entryCount: entries.length,
  };
}

/**
 * The signed-in user's entries in one week, newest first, with totals for the summary cards
 * (GET /timesheets/me?weekStart=YYYY-MM-DD). Like the API: 400 when weekStart is not a valid
 * date or not a Monday.
 */
export function getMyTimesheet({ weekStart }: MyTimesheetParams): Promise<TimesheetWeek> {
  if (!isWeekStart(weekStart)) {
    return mockError(new ApiError(400, WEEK_START_ERROR));
  }

  const weekEnd = getWeekEnd(weekStart);
  const userId = getMockCurrentUser().id;
  const entries = timeEntries
    .filter((entry) => entry.userId === userId && entry.date >= weekStart && entry.date <= weekEnd)
    .sort(compareNewestFirst);

  return mockResponse({
    weekStart,
    weekEnd,
    entries: entries.map(toListItem),
    summary: getSummary(entries),
  });
}

/**
 * Team Overview: logged and planned hours of every member of the projects the signed-in user
 * manages, in one week (GET /timesheets/team?weekStart=&projectId=). Only entries on those
 * projects count. Like the API: 400 for an invalid weekStart, 403 for a team member or a
 * project the user doesn't manage, 404 for an unknown project.
 */
export function getTeamTimesheet({
  weekStart,
  projectId,
}: TeamTimesheetParams): Promise<TeamTimesheetWeek> {
  if (!isWeekStart(weekStart)) {
    return mockError(new ApiError(400, WEEK_START_ERROR));
  }
  const user = getMockCurrentUser();
  if (!canSeeTeamTimesheets(user)) {
    return mockError(
      new ApiError(403, "Only admins and project managers can see team timesheets."),
    );
  }

  // Archived projects are left out, like everywhere else outside the archive.
  const allProjects = listMockProjects();
  const managed = getManagedProjects(user, allProjects)
    .filter((project) => project.status !== "ARCHIVED")
    .sort((a, b) => a.name.localeCompare(b.name));
  if (projectId && !managed.some((project) => project.id === projectId)) {
    return findMockProject(projectId)
      ? mockError(new ApiError(403, "You can only see timesheets of active projects you manage."))
      : mockError(new ApiError(404, `Project ${projectId} not found`));
  }

  const inView = projectId ? managed.filter((project) => project.id === projectId) : managed;
  const projectIds = new Set(inView.map((project) => project.id));
  const memberIds = new Set(
    inView.flatMap((project) => project.members.map((member) => member.id)),
  );
  const weekEnd = getWeekEnd(weekStart);
  const week = { start: weekStart, end: weekEnd };

  const entries = timeEntries.filter(
    (entry) => projectIds.has(entry.projectId) && entry.date >= weekStart && entry.date <= weekEnd,
  );
  const allocations = mockAllocations.filter((allocation) => projectIds.has(allocation.projectId));

  const members = listMockUsers()
    .filter((member) => memberIds.has(member.id))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((member): TeamMemberWeek => {
      const own = entries.filter((entry) => entry.userId === member.id);
      const summary = getSummary(own);
      const dailyMinutes = Array.from({ length: 7 }, (_, day) => {
        const date = toIsoDate(addDays(parseIsoDate(weekStart), day));
        return own
          .filter((entry) => entry.date === date)
          .reduce((sum, entry) => sum + entry.minutes, 0);
      });
      // Planned hours = weekly capacity × allocation (spec, "Alokacija i kapacitet").
      const percent = getTotalAllocation(allocations, allProjects, member.id, week);

      return {
        member: {
          id: member.id,
          name: member.name,
          avatarUrl: member.avatarUrl,
          jobTitle: member.jobTitle,
        },
        dailyMinutes,
        totalMinutes: summary.totalMinutes,
        billableMinutes: summary.billableMinutes,
        nonBillableMinutes: summary.nonBillableMinutes,
        plannedMinutes: Math.round((member.weeklyCapacity * 60 * percent) / 100),
      };
    });

  return mockResponse({
    weekStart,
    weekEnd,
    projects: managed.map((project) => ({ id: project.id, name: project.name })),
    members,
    summary: getSummary(entries),
  });
}

/** The entry with the description trimmed, or an ApiError(400) when it breaks a rule. */
function checkEntry(
  input: TimeEntryInput,
  userId: string,
  entryId?: string,
): TimeEntryInput | ApiError {
  const entry = { ...input, description: input.description.trim() };
  const error = validateTimeEntry(entry, {
    userId,
    project: findMockProject(entry.projectId),
    task: entry.taskId ? findMockTask(entry.taskId) : undefined,
    today: toIsoDate(new Date()),
    loggedMinutes: getLoggedMinutes(timeEntries, userId, entry.date, entryId),
  });
  return error ? new ApiError(400, error) : entry;
}

/** The signed-in user's entry, or an ApiError: 404 for an unknown entry, 403 for another user's. */
function findOwnEntry(id: string, action: "edit" | "delete"): TimeEntry | ApiError {
  const entry = timeEntries.find((item) => item.id === id);
  if (!entry) {
    return new ApiError(404, `Time entry ${id} not found`);
  }
  if (entry.userId !== getMockCurrentUser().id) {
    return new ApiError(403, `You can only ${action} your own time entries.`);
  }
  return entry;
}

/**
 * Logs time for the signed-in user (POST /timesheets). Like the API: 400 when the entry breaks
 * a rule from lib/time-entry-rules.ts (e.g. more than 24 h on the day).
 */
export function createTimeEntry(input: TimeEntryInput): Promise<TimeEntryListItem> {
  const userId = getMockCurrentUser().id;
  const checked = checkEntry(input, userId);
  if (checked instanceof ApiError) {
    return mockError(checked);
  }

  const entry: TimeEntry = { ...checked, id: `te-${nextEntryNumber++}`, userId };
  timeEntries = [...timeEntries, entry];
  return mockResponse(toListItem(entry));
}

/**
 * Changes one of the signed-in user's entries (PATCH /timesheets/:id). Like the API: 404 for an
 * unknown entry, 403 for another user's entry, 400 when the changed entry breaks a rule.
 */
export function updateTimeEntry(id: string, input: TimeEntryInput): Promise<TimeEntryListItem> {
  const existing = findOwnEntry(id, "edit");
  if (existing instanceof ApiError) {
    return mockError(existing);
  }
  // The old version of this entry doesn't count toward the daily limit.
  const checked = checkEntry(input, existing.userId, existing.id);
  if (checked instanceof ApiError) {
    return mockError(checked);
  }

  const entry: TimeEntry = { ...existing, ...checked };
  timeEntries = timeEntries.map((item) => (item.id === id ? entry : item));
  return mockResponse(toListItem(entry));
}

/**
 * Deletes one of the signed-in user's entries (DELETE /timesheets/:id).
 * Like the API: 404 for an unknown entry, 403 for another user's entry.
 */
export function deleteTimeEntry(id: string): Promise<void> {
  const existing = findOwnEntry(id, "delete");
  if (existing instanceof ApiError) {
    return mockError(existing);
  }

  timeEntries = timeEntries.filter((item) => item.id !== id);
  return mockResponse(undefined);
}
