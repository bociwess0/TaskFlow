import type { MilestoneStatus, Project } from "@/types/project";
import type { Priority, TaskStatus } from "@/types/task";

interface CalendarEventBase {
  id: string;
  /** ISO date (YYYY-MM-DD) of the deadline. */
  date: string;
  title: string;
  projectId: string;
  projectName: string;
}

/** A task's due date. */
export interface TaskCalendarEvent extends CalendarEventBase {
  kind: "task";
  priority: Priority;
  status: TaskStatus;
  /** Assigned to the signed-in user, so the calendar highlights it. */
  isMine: boolean;
}

/** A milestone's due date. */
export interface MilestoneCalendarEvent extends CalendarEventBase {
  kind: "milestone";
  status: MilestoneStatus;
}

export type CalendarEvent = TaskCalendarEvent | MilestoneCalendarEvent;

/** Deadlines of one month (GET /calendar?month=YYYY-MM&projectId=). */
export interface CalendarMonth {
  /** "YYYY-MM". */
  month: string;
  /** Projects in the user's scope, by name, for the project filter. */
  projects: Pick<Project, "id" | "name">[];
  /** By date; on the same day milestones first, then tasks by priority (urgent first). */
  events: CalendarEvent[];
}

export interface CalendarParams {
  /** "YYYY-MM". */
  month: string;
  /** Only this project; every project in scope when left out. */
  projectId?: string;
}
