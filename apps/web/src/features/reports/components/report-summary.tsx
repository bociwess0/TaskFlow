import { CircleAlert, CircleCheck, Clock, Wallet } from "lucide-react";
import { StatCard, StatCardSkeleton } from "@/components/shared/stat-card";
import { formatDuration } from "@/lib/format";
import { getBillableRate } from "@/lib/report-metrics";
import type { ReportSummary as ReportSummaryData } from "@/types/report";

const GRID_CLASS = "grid gap-4 sm:grid-cols-2 xl:grid-cols-4";

/** Total Hours, Billable Rate, Completed Tasks and Overdue Tasks of the report. */
export function ReportSummary({ summary }: { summary: ReportSummaryData }) {
  const billableRate = getBillableRate(summary);

  return (
    <div className={GRID_CLASS}>
      <StatCard
        label="Total Hours"
        value={formatDuration(summary.totalMinutes)}
        icon={Clock}
        tone="info"
        description={`${formatDuration(summary.nonBillableMinutes)} non-billable`}
      />
      <StatCard
        label="Billable Rate"
        value={billableRate === null ? "—" : `${billableRate}%`}
        icon={Wallet}
        tone="success"
        description={`${formatDuration(summary.billableMinutes)} billable`}
      />
      <StatCard
        label="Completed Tasks"
        value={summary.completedTasks}
        icon={CircleCheck}
        tone="highlight"
        description="Moved to Done in this period"
      />
      <StatCard
        label="Overdue Tasks"
        value={summary.overdueTasks}
        icon={CircleAlert}
        tone="danger"
        description="Due in this period, not done"
      />
    </div>
  );
}

export function ReportSummarySkeleton() {
  return (
    <div className={GRID_CLASS} aria-busy="true" aria-label="Loading report summary">
      {Array.from({ length: 4 }, (_, index) => (
        <StatCardSkeleton key={index} />
      ))}
    </div>
  );
}
