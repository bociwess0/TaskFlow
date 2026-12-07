import { addDays, getWeekStart, isIsoDate, parseIsoDate, toIsoDate } from "@/lib/dates";
import { ApiError } from "@/services/api-error";
import { getMockCurrentUser } from "@/services/auth-service";
import { mockTimeEntries } from "@/services/mock/time-entries";
import { mockError, mockResponse } from "@/services/mock-response";
import { findMockProject } from "@/services/projects-service";
import { findMockTask } from "@/services/tasks-service";
import type {
  MyTimesheetParams,
  TimeEntry,
  TimeEntryListItem,
  TimesheetSummary,
  TimesheetWeek,
} from "@/types/timesheet";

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
  if (!isIsoDate(weekStart) || getWeekStart(weekStart) !== weekStart) {
    return mockError(new ApiError(400, "weekStart must be a Monday (YYYY-MM-DD)."));
  }

  const weekEnd = toIsoDate(addDays(parseIsoDate(weekStart), 6));
  const userId = getMockCurrentUser().id;
  const entries = mockTimeEntries
    .filter((entry) => entry.userId === userId && entry.date >= weekStart && entry.date <= weekEnd)
    .sort(compareNewestFirst);

  return mockResponse({
    weekStart,
    weekEnd,
    entries: entries.map(toListItem),
    summary: getSummary(entries),
  });
}
