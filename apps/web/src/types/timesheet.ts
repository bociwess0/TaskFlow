import type { Project } from "@/types/project";
import type { User } from "@/types/user";

export type TimeEntryType = "BILLABLE" | "NON_BILLABLE";

/** Logged work of a user on a project (TimeEntry in the database). */
export interface TimeEntry {
  id: string;
  userId: string;
  projectId: string;
  /** Optional; when set, the task belongs to the same project. */
  taskId: string | null;
  /** ISO date (YYYY-MM-DD) the work was done. */
  date: string;
  /** Duration as a whole number of minutes, e.g. 90 for 1h 30m. */
  minutes: number;
  type: TimeEntryType;
  description: string;
}

/**
 * Body of POST /timesheets and PATCH /timesheets/:id. The user is always the signed-in user,
 * so userId is not sent.
 */
export type TimeEntryInput = Omit<TimeEntry, "id" | "userId">;

/** An entry as the API lists it, with the names the table shows. */
export interface TimeEntryListItem extends TimeEntry {
  projectName: string;
  /** Null when the entry has no task. */
  taskTitle: string | null;
}

/** Totals for the summary cards; calculated by the service. */
export interface TimesheetSummary {
  totalMinutes: number;
  billableMinutes: number;
  nonBillableMinutes: number;
  entryCount: number;
}

/** One week of a user's timesheet (GET /timesheets/me?weekStart=). */
export interface TimesheetWeek {
  /** Monday, ISO date (YYYY-MM-DD). */
  weekStart: string;
  /** Sunday, ISO date (YYYY-MM-DD), inclusive. */
  weekEnd: string;
  /** Newest first. */
  entries: TimeEntryListItem[];
  summary: TimesheetSummary;
}

export interface MyTimesheetParams {
  /** Monday of the week, ISO date (YYYY-MM-DD). */
  weekStart: string;
}

/** One member's week in Team Overview, counting only the projects in view. */
export interface TeamMemberWeek {
  member: Pick<User, "id" | "name" | "avatarUrl" | "jobTitle">;
  /** Logged minutes per day, Monday first (7 values). */
  dailyMinutes: number[];
  totalMinutes: number;
  billableMinutes: number;
  nonBillableMinutes: number;
  /** Weekly capacity × the member's allocation on the projects in view that week. */
  plannedMinutes: number;
}

/** Team Overview for one week (GET /timesheets/team?weekStart=&projectId=). */
export interface TeamTimesheetWeek {
  /** Monday, ISO date (YYYY-MM-DD). */
  weekStart: string;
  /** Sunday, ISO date (YYYY-MM-DD), inclusive. */
  weekEnd: string;
  /** Projects the user can filter by (the ones they manage, not archived), by name. */
  projects: Pick<Project, "id" | "name">[];
  /** Every member of the projects in view, also those without entries this week, by name. */
  members: TeamMemberWeek[];
  /** Totals of the projects in view, for the summary cards. */
  summary: TimesheetSummary;
}

export interface TeamTimesheetParams {
  /** Monday of the week, ISO date (YYYY-MM-DD). */
  weekStart: string;
  /** Only this project; all managed projects when left out. */
  projectId?: string;
}
