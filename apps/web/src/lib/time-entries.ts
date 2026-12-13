import type { DateRange } from "@/types/resource";
import type { TimeEntry, TimesheetSummary } from "@/types/timesheet";

type SummedEntry = Pick<TimeEntry, "minutes" | "type">;

/** Total, billable and non-billable minutes and the number of entries. */
export function summarizeTimeEntries(entries: SummedEntry[]): TimesheetSummary {
  const minutesOf = (list: SummedEntry[]) => list.reduce((sum, entry) => sum + entry.minutes, 0);

  return {
    totalMinutes: minutesOf(entries),
    billableMinutes: minutesOf(entries.filter((entry) => entry.type === "BILLABLE")),
    nonBillableMinutes: minutesOf(entries.filter((entry) => entry.type === "NON_BILLABLE")),
    entryCount: entries.length,
  };
}

/** Entries dated within the range (inclusive). */
export function getEntriesInRange<T extends Pick<TimeEntry, "date">>(
  entries: T[],
  range: DateRange,
): T[] {
  return entries.filter((entry) => entry.date >= range.start && entry.date <= range.end);
}
