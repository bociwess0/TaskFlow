"use client";

import { CircleDollarSign, Clock, Hourglass, ListChecks } from "lucide-react";
import { ErrorState } from "@/components/shared/error-state";
import { StatCard, StatCardSkeleton } from "@/components/shared/stat-card";
import { Card } from "@/components/ui/card";
import { useMyTimesheet } from "@/features/timesheets/hooks/use-my-timesheet";
import { useTimesheetWeek } from "@/features/timesheets/hooks/use-timesheet-week";
import { formatDuration } from "@/lib/format";

const GRID_CLASS = "grid gap-4 sm:grid-cols-2 xl:grid-cols-4";

/** Totals of the selected week: total, billable and non-billable hours, number of entries. */
export function TimesheetSummary() {
  const { weekStart } = useTimesheetWeek();
  const { data, isPending, isError, refetch } = useMyTimesheet(weekStart);

  if (isPending) {
    return <TimesheetSummarySkeleton />;
  }

  if (isError) {
    return (
      <Card>
        <ErrorState message="Could not load timesheet summary." onRetry={() => refetch()} />
      </Card>
    );
  }

  const { summary } = data;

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
