import { addDays, getWeekStart, isIsoDate, parseIsoDate, toIsoDate } from "@/lib/dates";
import { getLoggedMinutes, validateTimeEntry } from "@/lib/time-entry-rules";
import { ApiError } from "@/services/api-error";
import { getMockCurrentUser } from "@/services/auth-service";
import { mockTimeEntries } from "@/services/mock/time-entries";
import { mockError, mockResponse } from "@/services/mock-response";
import { findMockProject } from "@/services/projects-service";
import { findMockTask } from "@/services/tasks-service";
import type {
  MyTimesheetParams,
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
