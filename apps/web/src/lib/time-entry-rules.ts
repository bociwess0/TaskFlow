/*
 * Rules a time entry must follow, as pure functions. The mock service and the seed data use
 * them today; the API (NestJS) checks the same rules, because the browser can't be trusted.
 * Each check returns an error message, or null when the rule is met.
 */
import { isIsoDate } from "@/lib/dates";
import { formatDate, formatDuration, formatShortIsoDate } from "@/lib/format";
import type { Project } from "@/types/project";
import type { Task } from "@/types/task";
import type { TimeEntry, TimeEntryInput } from "@/types/timesheet";

export const MAX_MINUTES_PER_DAY = 24 * 60;
export const DESCRIPTION_MAX_LENGTH = 200;
/** Durations are logged in steps of 15 minutes (the form offers 00, 15, 30 and 45). */
export const MINUTE_STEP = 15;

export type TimeEntryRuleProject = Pick<Project, "status" | "startDate" | "endDate" | "members">;

/** The user is a member of the project and it isn't archived. */
export function checkProjectAccess(userId: string, project: TimeEntryRuleProject | undefined) {
  if (
    !project ||
    project.status === "ARCHIVED" ||
    !project.members.some((member) => member.id === userId)
  ) {
    return "You can only log time on active projects you're a member of.";
  }
  return null;
}

/** The date is within the project period and not in the future (today is YYYY-MM-DD). */
export function checkEntryDate(date: string, project: TimeEntryRuleProject, today: string) {
  if (!isIsoDate(date)) {
    return "Enter a valid date.";
  }
  if (date > today) {
    return "You can't log time for a future date.";
  }
  // ISO dates compare correctly as strings.
  if (date < project.startDate || date > project.endDate) {
    return `The date must be within the project period (${formatDate(project.startDate)} – ${formatDate(project.endDate)}).`;
  }
  return null;
}

/** The task, when there is one, belongs to the entry's project. */
export function checkEntryTask(
  taskId: string | null,
  task: Pick<Task, "projectId"> | undefined,
  projectId: string,
) {
  if (taskId !== null && task?.projectId !== projectId) {
    return "The task doesn't belong to this project.";
  }
  return null;
}

/** The duration is a whole number of minutes greater than 0, in steps of 15 minutes. */
export function checkEntryMinutes(minutes: number) {
  if (!Number.isInteger(minutes) || minutes <= 0) {
    return "Duration must be a whole number of minutes greater than 0.";
  }
  if (minutes % MINUTE_STEP !== 0) {
    return "Duration must be in steps of 15 minutes.";
  }
  return null;
}

/**
 * Minutes the user already has on the date. When editing, the old version of the edited entry
 * is left out (excludeEntryId), because the new version replaces it.
 */
export function getLoggedMinutes(
  entries: TimeEntry[],
  userId: string,
  date: string,
  excludeEntryId?: string,
): number {
  return entries
    .filter(
      (entry) => entry.userId === userId && entry.date === date && entry.id !== excludeEntryId,
    )
    .reduce((sum, entry) => sum + entry.minutes, 0);
}

/** All of the user's entries on one day add up to at most 24 h. */
export function checkDailyLimit(minutes: number, loggedMinutes: number, date: string) {
  if (loggedMinutes + minutes > MAX_MINUTES_PER_DAY) {
    return `You can log at most 24h per day. ${formatDuration(loggedMinutes)} is already logged on ${formatShortIsoDate(date)}.`;
  }
  return null;
}

/** The description is required and at most 200 characters. */
export function checkDescription(description: string) {
  const length = description.trim().length;
  if (length === 0) {
    return "Description is required.";
  }
  if (length > DESCRIPTION_MAX_LENGTH) {
    return `Description can be at most ${DESCRIPTION_MAX_LENGTH} characters.`;
  }
  return null;
}

/** What the rules need to know besides the entry itself. */
export interface TimeEntryRuleContext {
  userId: string;
  /** The entry's project; undefined when it doesn't exist. */
  project: TimeEntryRuleProject | undefined;
  /** The entry's task; undefined when there is none or it doesn't exist. */
  task: Pick<Task, "projectId"> | undefined;
  /** Today, YYYY-MM-DD. */
  today: string;
  /** From getLoggedMinutes. */
  loggedMinutes: number;
}

/** Runs every rule in order; the first broken rule's message, or null when the entry is valid. */
export function validateTimeEntry(input: TimeEntryInput, context: TimeEntryRuleContext) {
  const { userId, project, task, today, loggedMinutes } = context;
  const accessError = checkProjectAccess(userId, project);
  if (accessError || !project) {
    return accessError;
  }

  return (
    checkEntryDate(input.date, project, today) ??
    checkEntryTask(input.taskId, task, input.projectId) ??
    checkEntryMinutes(input.minutes) ??
    checkDailyLimit(input.minutes, loggedMinutes, input.date) ??
    checkDescription(input.description)
  );
}
