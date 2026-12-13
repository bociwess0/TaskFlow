"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useReport } from "@/features/reports/hooks/use-report";
import { useReportFilters } from "@/features/reports/hooks/use-report-filters";
import { getHoursByMemberCsvRows, toCsv } from "@/lib/csv";
import type { Report } from "@/types/report";

const BYTE_ORDER_MARK = String.fromCharCode(0xfeff);

/** e.g. hours-by-member_2026-12-01_2026-12-31_p-2.csv */
function getFileName(report: Report, projectId: string | undefined): string {
  const parts = ["hours-by-member", report.range.start, report.range.end, projectId];
  return `${parts.filter(Boolean).join("_")}.csv`;
}

/** Starts a download of a text file made in the browser. */
function downloadFile(content: string, fileName: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

/** Hours by member of the selected period and project as a CSV file, made in the browser. */
export function ExportCsvButton() {
  const { data } = useReport();
  const { projectId } = useReportFilters();
  const isEmpty = !data || data.hoursByMember.length === 0;

  const exportCsv = () => {
    if (!data) return;
    downloadFile(
      // The byte order mark lets Excel read UTF-8 names (e.g. Đorđević) correctly.
      BYTE_ORDER_MARK + toCsv(getHoursByMemberCsvRows(data.hoursByMember)),
      getFileName(data, projectId),
      "text/csv;charset=utf-8",
    );
  };

  return (
    <Button
      variant="outline"
      className="h-10 w-full sm:w-auto"
      onClick={exportCsv}
      disabled={isEmpty}
      title={isEmpty ? "No time logged in this period" : undefined}
    >
      <Download data-icon="inline-start" />
      Export CSV
    </Button>
  );
}
