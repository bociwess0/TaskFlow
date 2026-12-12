"use client";

import { Building2, FolderKanban, type LucideIcon, UserRound } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ReportSummary, ReportSummarySkeleton } from "@/features/reports/components/report-summary";
import { useReport } from "@/features/reports/hooks/use-report";
import { useReportFilters } from "@/features/reports/hooks/use-report-filters";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { isClientError } from "@/services/api-error";
import type { Report, ReportScope } from "@/types/report";

const SCOPE_TEXT: Record<ReportScope, { icon: LucideIcon; text: string }> = {
  organization: { icon: Building2, text: "Whole organization" },
  "managed-projects": { icon: FolderKanban, text: "Projects you manage" },
  personal: { icon: UserRound, text: "Your personal overview: your tasks and logged time" },
};

/** Whose data and which dates the report covers. */
function ReportScopeLine({ report }: { report: Report }) {
  const { icon: Icon, text } = SCOPE_TEXT[report.scope];
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
      <Icon className="size-4 shrink-0" aria-hidden />
      <span>{text}</span>
      <span aria-hidden>·</span>
      <span>
        {formatDate(report.range.start)} – {formatDate(report.range.end)}
      </span>
    </p>
  );
}

/** Everything below the page header; all parts read the same report. */
export function ReportView() {
  const { projectId, setProjectId } = useReportFilters();
  const { data, isPending, isError, error, isPlaceholderData, refetch } = useReport();

  if (isPending) {
    return <ReportViewSkeleton />;
  }

  if (isError) {
    return (
      <Card className="py-12">
        {/* A project outside the user's scope (e.g. an old link): retrying won't help. */}
        {projectId && isClientError(error) ? (
          <EmptyState
            message="You can't see reports of this project."
            action={
              <Button variant="outline" size="sm" onClick={() => setProjectId(undefined)}>
                Show all projects
              </Button>
            }
          />
        ) : (
          <ErrorState message="Could not load the report." onRetry={() => refetch()} />
        )}
      </Card>
    );
  }

  return (
    <div
      className={cn("flex flex-col gap-6 transition-opacity", isPlaceholderData && "opacity-60")}
      aria-busy={isPlaceholderData}
    >
      <ReportScopeLine report={data} />
      <ReportSummary summary={data.summary} />
    </div>
  );
}

export function ReportViewSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-5 w-72" />
      <ReportSummarySkeleton />
    </div>
  );
}
