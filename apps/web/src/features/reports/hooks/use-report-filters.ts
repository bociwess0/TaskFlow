"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { useSearchParamsUpdater } from "@/hooks/use-search-params-updater";
import { DEFAULT_REPORT_PERIOD, isReportPeriod } from "@/lib/report-period";
import type { ReportPeriod } from "@/types/report";

/**
 * Report period in ?period= and project in ?project=. The default period (this month) and
 * unknown values leave the param out.
 */
export function useReportFilters() {
  const searchParams = useSearchParams();
  const updateSearchParams = useSearchParamsUpdater();

  const value = searchParams.get("period");
  const period = isReportPeriod(value) ? value : DEFAULT_REPORT_PERIOD;
  const projectId = searchParams.get("project") || undefined;

  const setPeriod = useCallback(
    (next: ReportPeriod) =>
      updateSearchParams({ period: next === DEFAULT_REPORT_PERIOD ? undefined : next }),
    [updateSearchParams],
  );

  const setProjectId = useCallback(
    (next: string | undefined) => updateSearchParams({ project: next }),
    [updateSearchParams],
  );

  return { period, setPeriod, projectId, setProjectId };
}
