"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useReport } from "@/features/reports/hooks/use-report";
import { useReportFilters } from "@/features/reports/hooks/use-report-filters";
import { isReportPeriod, REPORT_PERIOD_LABEL, REPORT_PERIODS } from "@/lib/report-period";

/** Select value for every project in scope; Select items can't have an empty value. */
const ALL_PROJECTS = "all";

const TRIGGER_CLASS = "w-full bg-card px-3 data-[size=default]:h-10";

/** Period and project of the report, kept in ?period= and ?project=. */
export function ReportFilters() {
  const { period, setPeriod, projectId, setProjectId } = useReportFilters();
  // The project options come with the report (projects in the user's scope).
  const { data } = useReport();

  return (
    <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto">
      <Select
        value={period}
        onValueChange={(value) => {
          if (isReportPeriod(value)) setPeriod(value);
        }}
      >
        <SelectTrigger aria-label="Period" className={`${TRIGGER_CLASS} sm:w-40`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="end">
          {REPORT_PERIODS.map((option) => (
            <SelectItem key={option} value={option}>
              {REPORT_PERIOD_LABEL[option]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={projectId ?? ALL_PROJECTS}
        onValueChange={(value) => setProjectId(value === ALL_PROJECTS ? undefined : value)}
      >
        <SelectTrigger aria-label="Filter by project" className={`${TRIGGER_CLASS} sm:w-52`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="end">
          <SelectItem value={ALL_PROJECTS}>All projects</SelectItem>
          {(data?.projects ?? []).map((project) => (
            <SelectItem key={project.id} value={project.id}>
              {project.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/** Placeholder while the URL-driven filters load on the client. */
export function ReportFiltersSkeleton() {
  return (
    <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto">
      <Skeleton className="h-10 sm:w-40" />
      <Skeleton className="h-10 sm:w-52" />
    </div>
  );
}
