import { addDays, getWeekStart, parseIsoDate, toIsoDate } from "@/lib/dates";
import type { CalendarEvent } from "@/types/calendar";
import type { DateRange } from "@/types/resource";
import type { Priority } from "@/types/task";

/*
 * Calendar months as "YYYY-MM" strings (local dates). Weeks run Monday–Sunday, like the rest
 * of the app.
 */

/** "YYYY-MM" of a local date. */
export function toMonth(date: Date): string {
  return toIsoDate(date).slice(0, 7);
}

/** True for "YYYY-MM" with a month from 01 to 12. */
export function isMonth(value: string): boolean {
  if (!/^\d{4}-\d{2}$/.test(value)) return false;
  const month = Number(value.slice(5, 7));
  return month >= 1 && month <= 12;
}

/** The month moved by whole months (negative for earlier months). */
export function addMonths(month: string, months: number): string {
  const [year, monthNumber] = month.split("-").map(Number);
  return toMonth(new Date(year, monthNumber - 1 + months, 1));
}

/** First and last day of the month, inclusive. */
export function getMonthRange(month: string): DateRange {
  const [year, monthNumber] = month.split("-").map(Number);
  return {
    start: toIsoDate(new Date(year, monthNumber - 1, 1)),
    end: toIsoDate(new Date(year, monthNumber, 0)),
  };
}

const PRIORITY_ORDER: Record<Priority, number> = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

/** By date; on the same day milestones first, then tasks by priority (urgent first), then title. */
export function compareCalendarEvents(a: CalendarEvent, b: CalendarEvent): number {
  if (a.date !== b.date) return a.date.localeCompare(b.date);
  if (a.kind !== b.kind) return a.kind === "milestone" ? -1 : 1;
  if (a.kind === "task" && b.kind === "task" && a.priority !== b.priority) {
    return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
  }
  return a.title.localeCompare(b.title);
}

/** Events grouped by their ISO date, keeping their order. */
export function groupEventsByDate<T extends Pick<CalendarEvent, "date">>(
  events: T[],
): Map<string, T[]> {
  const byDate = new Map<string, T[]>();
  for (const event of events) {
    byDate.set(event.date, [...(byDate.get(event.date) ?? []), event]);
  }
  return byDate;
}

/**
 * Weeks of the month grid: Monday–Sunday rows from the week of the 1st to the week of the last
 * day, each with 7 ISO dates. Days of the previous and next month fill the first and last row.
 */
export function getMonthWeeks(month: string): string[][] {
  const { start, end } = getMonthRange(month);
  const weeks: string[][] = [];
  let weekStart = parseIsoDate(getWeekStart(start));

  while (toIsoDate(weekStart) <= end) {
    const monday = weekStart;
    weeks.push(Array.from({ length: 7 }, (_, day) => toIsoDate(addDays(monday, day))));
    weekStart = addDays(weekStart, 7);
  }

  return weeks;
}
