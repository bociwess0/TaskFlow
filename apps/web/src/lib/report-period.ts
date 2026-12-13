import { toIsoDate } from "@/lib/dates";
import type { ReportPeriod } from "@/types/report";
import type { DateRange } from "@/types/resource";

export const REPORT_PERIODS: ReportPeriod[] = [
  "this-month",
  "last-month",
  "this-quarter",
  "last-quarter",
];

/** Period the Reports page shows when ?period= is missing. */
export const DEFAULT_REPORT_PERIOD: ReportPeriod = "this-month";

export const REPORT_PERIOD_LABEL: Record<ReportPeriod, string> = {
  "this-month": "This month",
  "last-month": "Last month",
  "this-quarter": "This quarter",
  "last-quarter": "Last quarter",
};

export function isReportPeriod(value: string | null): value is ReportPeriod {
  return REPORT_PERIODS.some((period) => period === value);
}

/** Calendar month or quarter of the period, relative to `today` (local dates, inclusive). */
export function getReportPeriodRange(period: ReportPeriod, today: Date = new Date()): DateRange {
  const year = today.getFullYear();
  const month = today.getMonth();
  const quarterStart = month - (month % 3);

  // Date handles negative months, e.g. January minus one month is December of the last year.
  const range = (firstMonth: number, months: number): DateRange => ({
    start: toIsoDate(new Date(year, firstMonth, 1)),
    end: toIsoDate(new Date(year, firstMonth + months, 0)),
  });

  switch (period) {
    case "this-month":
      return range(month, 1);
    case "last-month":
      return range(month - 1, 1);
    case "this-quarter":
      return range(quarterStart, 3);
    case "last-quarter":
      return range(quarterStart - 3, 3);
  }
}
