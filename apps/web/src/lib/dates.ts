/*
 * Local calendar dates as ISO strings (YYYY-MM-DD). Weeks run Monday–Sunday.
 * ISO dates compare correctly as strings.
 */

/** Local date as YYYY-MM-DD (toISOString would use UTC and can give yesterday). */
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** YYYY-MM-DD as a local date (new Date("YYYY-MM-DD") would be UTC midnight). */
export function parseIsoDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** True for an existing calendar date written as YYYY-MM-DD (e.g. not 2026-02-30). */
export function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && toIsoDate(parseIsoDate(value)) === value;
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Monday of the week that contains the date. */
export function getWeekStart(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  // getDay() is 0 for Sunday; the week starts on Monday.
  const daysSinceMonday = (date.getDay() + 6) % 7;
  return toIsoDate(addDays(date, -daysSinceMonday));
}

/** Sunday of the week that starts on the given Monday. */
export function getWeekEnd(weekStart: string): string {
  return toIsoDate(addDays(parseIsoDate(weekStart), 6));
}

/** The date moved by whole weeks (negative for earlier weeks). */
export function addWeeks(isoDate: string, weeks: number): string {
  return toIsoDate(addDays(parseIsoDate(isoDate), weeks * 7));
}
