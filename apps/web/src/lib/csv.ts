import { toHours } from "@/lib/report-metrics";
import type { MemberHours } from "@/types/report";

type CsvValue = string | number;

/** A value as a CSV field; quoted when it contains a comma, quote or line break (RFC 4180). */
function toCsvField(value: CsvValue): string {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** Rows as CSV text with CRLF line breaks, as spreadsheet apps expect. */
export function toCsv(rows: CsvValue[][]): string {
  return rows.map((row) => row.map(toCsvField).join(",")).join("\r\n");
}

/** Hours by member as CSV rows: a header and one row per member, in decimal hours. */
export function getHoursByMemberCsvRows(rows: MemberHours[]): CsvValue[][] {
  return [
    ["Member", "Billable hours", "Non-billable hours", "Total hours"],
    ...rows.map((row) => [
      row.member.name,
      toHours(row.billableMinutes),
      toHours(row.nonBillableMinutes),
      toHours(row.totalMinutes),
    ]),
  ];
}
