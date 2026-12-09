"use client";

import { CircleDollarSign, Clock, Hourglass, ListChecks } from "lucide-react";
import { ErrorState } from "@/components/shared/error-state";
import { StatCard, StatCardSkeleton } from "@/components/shared/stat-card";
import { Card } from "@/components/ui/card";
import { useMyTimesheet } from "@/features/timesheets/hooks/use-my-timesheet";
import { useTeamProjectFilter } from "@/features/timesheets/hooks/use-team-project-filter";
import { useTeamTimesheet } from "@/features/timesheets/hooks/use-team-timesheet";
import { useTimesheetView } from "@/features/timesheets/hooks/use-timesheet-view";
import { useTimesheetWeek } from "@/features/timesheets/hooks/use-timesheet-week";
import { formatDuration } from "@/lib/format";
import type { TimesheetSummary as Summary } from "@/types/timesheet";

const GRID_CLASS = "grid gap-4 sm:grid-cols-2 xl:grid-cols-4";

/**
 * Totals of the selected week for the selected tab: the user's own hours on My Entries, the
 * team's hours on Team Overview.
 */
export function TimesheetSummary() {
  const { view, isPending } = useTimesheetView();

  if (isPending) {
    return <TimesheetSummarySkeleton />;
  }

  return view === "team" ? <TeamSummary /> : <MySummary />;
}

function MySummary() {
  const { weekStart } = useTimesheetWeek();
  const { data, isPending, isError, refetch } = useMyTimesheet(weekStart);

  if (isPending) return <TimesheetSummarySkeleton />;
  if (isError) return <SummaryError onRetry={() => refetch()} />;
  return <SummaryCards summary={data.summary} />;
}

function TeamSummary() {
  const { weekStart } = useTimesheetWeek();
  const { projectId } = useTeamProjectFilter();
  const { data, isPending, isError, refetch } = useTeamTimesheet(weekStart, projectId);

  if (isPending) return <TimesheetSummarySkeleton />;
  if (isError) return <SummaryError onRetry={() => refetch()} />;
  return <SummaryCards summary={data.summary} />;
}

function SummaryError({ onRetry }: { onRetry: () => void }) {
  return (
    <Card>
      <ErrorState message="Could not load timesheet summary." onRetry={onRetry} />
    </Card>
  );
}

function SummaryCards({ summary }: { summary: Summary }) {
  return (
    <div className={GRID_CLASS}>
      <StatCard
        label="Total Hours"
        value={formatDuration(summary.totalMinutes)}
        icon={Clock}
        tone="info"
      />
      <StatCard
        label="Billable Hours"
        value={formatDuration(summary.billableMinutes)}
        icon={CircleDollarSign}
        tone="success"
      />
      <StatCard
        label="Non-billable"
        value={formatDuration(summary.nonBillableMinutes)}
        icon={Hourglass}
        tone="warning"
      />
      <StatCard label="Entries" value={summary.entryCount} icon={ListChecks} tone="highlight" />
    </div>
  );
}

export function TimesheetSummarySkeleton() {
  return (
    <div className={GRID_CLASS}>
      {Array.from({ length: 4 }, (_, index) => (
        <StatCardSkeleton key={index} />
      ))}
    </div>
  );
}
