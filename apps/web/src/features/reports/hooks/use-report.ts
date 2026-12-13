"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useReportFilters } from "@/features/reports/hooks/use-report-filters";
import { getReport } from "@/services/reports-service";
import type { ReportParams } from "@/types/report";

export const reportKeys = {
  all: ["reports"] as const,
  detail: (params: ReportParams) => [...reportKeys.all, params] as const,
};

/** The report for the period and project in the URL; every part of the page shares it. */
export function useReport() {
  const { period, projectId } = useReportFilters();
  const params: ReportParams = { period, projectId };

  return useQuery({
    queryKey: reportKeys.detail(params),
    queryFn: () => getReport(params),
    // Keep the current report on screen while another period or project loads.
    placeholderData: keepPreviousData,
  });
}
