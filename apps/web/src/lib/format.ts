import { addDays, parseIsoDate, toIsoDate } from "@/lib/dates";

const LOCALE = "en-US";

const relativeTimeFormat = new Intl.RelativeTimeFormat(LOCALE, { numeric: "auto" });

const RELATIVE_UNITS: Array<[unit: Intl.RelativeTimeFormatUnit, seconds: number]> = [
  ["year", 365 * 24 * 60 * 60],
  ["month", 30 * 24 * 60 * 60],
  ["week", 7 * 24 * 60 * 60],
  ["day", 24 * 60 * 60],
  ["hour", 60 * 60],
  ["minute", 60],
];

/** "2 minutes ago", "1 hour ago", "yesterday"... */
export function formatRelativeTime(date: string | Date, now = new Date()): string {
  const diffSeconds = (new Date(date).getTime() - now.getTime()) / 1000;
  for (const [unit, seconds] of RELATIVE_UNITS) {
    if (Math.abs(diffSeconds) >= seconds) {
      return relativeTimeFormat.format(Math.round(diffSeconds / seconds), unit);
    }
  }
  return "just now";
}

/** Duration in minutes as hours and minutes: "38h 30m", "4h 00m", "0h 00m". */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = String(minutes % 60).padStart(2, "0");
  return `${hours}h ${rest}m`;
}

/** "Sep 25" */
export function formatShortDate(date: string | Date): string {
  return new Date(date).toLocaleDateString(LOCALE, { month: "short", day: "numeric" });
}

/** "Sep 25" for an ISO date (YYYY-MM-DD), independent of the viewer's time zone. */
export function formatShortIsoDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString(LOCALE, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** "Dec 15, 2024" for an ISO date (YYYY-MM-DD), independent of the viewer's time zone. */
export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString(LOCALE, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Monday–Sunday week from its Monday (YYYY-MM-DD): "Nov 30 – Dec 6, 2026", or with both
 * years when the week crosses into a new year: "Dec 28, 2026 – Jan 3, 2027".
 */
export function formatWeekRange(weekStart: string): string {
  const weekEnd = toIsoDate(addDays(parseIsoDate(weekStart), 6));
  const start =
    weekStart.slice(0, 4) === weekEnd.slice(0, 4)
      ? formatShortIsoDate(weekStart)
      : formatDate(weekStart);
  return `${start} – ${formatDate(weekEnd)}`;
}

/** "Mon, Sep 23, 2024" */
export function formatLongDate(date: string | Date): string {
  return new Date(date).toLocaleDateString(LOCALE, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** "Jan" for an ISO month start date (YYYY-MM-DD), independent of the viewer's time zone. */
export function formatMonth(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString(LOCALE, { month: "short", timeZone: "UTC" });
}

/** "December 2026" for a month written as YYYY-MM. */
export function formatMonthYear(month: string): string {
  return new Date(`${month}-01`).toLocaleDateString(LOCALE, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** "Mon, Dec 14" for an ISO date (YYYY-MM-DD), independent of the viewer's time zone. */
export function formatDayHeading(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString(LOCALE, {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** Whole days from today until the given date (negative when overdue). */
export function daysUntil(date: string | Date, now = new Date()): number {
  const startOfDay = (value: Date) =>
    new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
  return Math.round((startOfDay(new Date(date)) - startOfDay(now)) / (24 * 60 * 60 * 1000));
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
