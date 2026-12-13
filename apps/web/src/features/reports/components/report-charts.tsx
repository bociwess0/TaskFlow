"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  REPORT_CHART_HEIGHT_CLASS,
  ReportChartCard,
} from "@/features/reports/components/report-chart-card";
import { toHours } from "@/lib/report-metrics";
import { TASK_STATUS_COLOR, TASK_STATUS_LABEL, TASK_STATUSES } from "@/lib/task-status";
import { cn } from "@/lib/utils";
import type { Report } from "@/types/report";

/*
 * Report charts (Recharts through shadcn chart, like the Dashboard). Bars are horizontal so long
 * project and member names stay readable.
 */

const CHART_CLASS = `aspect-auto ${REPORT_CHART_HEIGHT_CLASS} w-full`;
const CATEGORY_AXIS_WIDTH = 120;
const LEGEND = (
  <ChartLegend
    verticalAlign="top"
    align="right"
    content={<ChartLegendContent className="justify-end pt-0 pb-4" />}
  />
);

const progressConfig = {
  progress: { label: "Progress (%)", color: "var(--primary)" },
} satisfies ChartConfig;

export function ProjectProgressChart({ report }: { report: Report }) {
  const data = report.projectProgress.map((item) => ({
    name: item.project.name,
    progress: item.progress,
  }));

  return (
    <ReportChartCard
      title="Project Progress"
      isEmpty={data.length === 0}
      emptyMessage="No projects in this report."
    >
      <ChartContainer config={progressConfig} className={CHART_CLASS}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid horizontal={false} strokeDasharray="3 3" />
          <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} />
          <YAxis
            type="category"
            dataKey="name"
            width={CATEGORY_AXIS_WIDTH}
            tickLine={false}
            axisLine={false}
          />
          <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
          <Bar dataKey="progress" fill="var(--color-progress)" radius={4} barSize={14} />
        </BarChart>
      </ChartContainer>
    </ReportChartCard>
  );
}

const statusConfig = Object.fromEntries(
  TASK_STATUSES.map((status) => [
    status,
    { label: TASK_STATUS_LABEL[status], color: TASK_STATUS_COLOR[status] },
  ]),
) satisfies ChartConfig;

/** Donut of tasks by status. */
export function TasksByStatusChart({ report }: { report: Report }) {
  const segments = TASK_STATUSES.map((status) => ({
    status,
    count: report.tasksByStatus[status],
  }));
  const total = segments.reduce((sum, segment) => sum + segment.count, 0);

  return (
    <ReportChartCard
      title="Tasks by Status"
      description="Tasks active in this period"
      isEmpty={total === 0}
      emptyMessage="No tasks in this period."
    >
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
        <div className="relative size-44 shrink-0">
          <ChartContainer config={statusConfig} className="aspect-square size-full">
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent nameKey="status" hideLabel />}
              />
              <Pie
                data={segments}
                dataKey="count"
                nameKey="status"
                innerRadius="62%"
                outerRadius="100%"
                strokeWidth={0}
              >
                {segments.map((segment) => (
                  <Cell key={segment.status} fill={`var(--color-${segment.status})`} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold tracking-tight">{total}</span>
            <span className="text-xs text-muted-foreground">Tasks</span>
          </div>
        </div>
        <ul className="flex w-full flex-col gap-3">
          {segments.map((segment) => (
            <li key={segment.status} className="flex items-center gap-2 text-sm">
              <span
                className="size-2.5 rounded-full"
                style={{ backgroundColor: TASK_STATUS_COLOR[segment.status] }}
                aria-hidden
              />
              <span className="flex-1 text-muted-foreground">
                {TASK_STATUS_LABEL[segment.status]}
              </span>
              <span className="font-semibold">{segment.count}</span>
            </li>
          ))}
        </ul>
      </div>
    </ReportChartCard>
  );
}

/** Tasks per member, each as a bar split by status in the status colors. */
export function TasksByMemberChart({ report }: { report: Report }) {
  return (
    <ReportChartCard
      title="Tasks by Member"
      description="Tasks active in this period, by status"
      isEmpty={report.tasksByMember.length === 0}
      emptyMessage="No tasks in this period."
    >
      {/* Same height as the other charts; a long member list scrolls. */}
      <ul
        className={cn(
          REPORT_CHART_HEIGHT_CLASS,
          "flex flex-col gap-3 overflow-y-auto rounded-sm pr-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        )}
        tabIndex={0}
        aria-label="Tasks by member"
      >
        {report.tasksByMember.map((row) => (
          <li key={row.member.id} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="truncate">{row.member.name}</span>
              <span className="shrink-0 text-muted-foreground tabular-nums">
                {row.total} {row.total === 1 ? "task" : "tasks"}
              </span>
            </div>
            <div
              className="flex h-2 shrink-0 overflow-hidden rounded-full bg-muted"
              role="img"
              aria-label={TASK_STATUSES.map(
                (status) => `${TASK_STATUS_LABEL[status]} ${row.counts[status]}`,
              ).join(", ")}
            >
              {TASK_STATUSES.map((status) =>
                row.counts[status] > 0 ? (
                  <span
                    key={status}
                    style={{
                      width: `${(row.counts[status] / row.total) * 100}%`,
                      backgroundColor: TASK_STATUS_COLOR[status],
                    }}
                  />
                ) : null,
              )}
            </div>
          </li>
        ))}
      </ul>
    </ReportChartCard>
  );
}

const hoursConfig = {
  billable: { label: "Billable (h)", color: "var(--success)" },
  nonBillable: { label: "Non-billable (h)", color: "var(--warning)" },
} satisfies ChartConfig;

/** Logged hours per member, billable and non-billable stacked. */
export function HoursByMemberChart({ report }: { report: Report }) {
  const data = report.hoursByMember.map((row) => ({
    name: row.member.name,
    billable: toHours(row.billableMinutes),
    nonBillable: toHours(row.nonBillableMinutes),
  }));
  const { averageAllocation, overallocatedCount, memberCount } = report.utilization;
  const utilization =
    memberCount > 0
      ? `Team utilization: ${averageAllocation}% average allocation, ${overallocatedCount} overallocated`
      : undefined;

  return (
    <ReportChartCard
      title="Hours by Member"
      description={utilization}
      isEmpty={data.length === 0}
      emptyMessage="No time logged in this period."
    >
      <ChartContainer config={hoursConfig} className={CHART_CLASS}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid horizontal={false} strokeDasharray="3 3" />
          <XAxis type="number" tickLine={false} axisLine={false} />
          <YAxis
            type="category"
            dataKey="name"
            width={CATEGORY_AXIS_WIDTH}
            tickLine={false}
            axisLine={false}
          />
          <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
          {LEGEND}
          <Bar dataKey="billable" stackId="hours" fill="var(--color-billable)" barSize={14} />
          <Bar
            dataKey="nonBillable"
            stackId="hours"
            fill="var(--color-nonBillable)"
            radius={[0, 4, 4, 0]}
            barSize={14}
          />
        </BarChart>
      </ChartContainer>
    </ReportChartCard>
  );
}

const estimateConfig = {
  estimated: { label: "Estimated (h)", color: "var(--highlight)" },
  actual: { label: "Actual (h)", color: "var(--primary)" },
} satisfies ChartConfig;

/** Estimated hours of the tasks next to logged hours, per project. */
export function EstimatedVsActualChart({ report }: { report: Report }) {
  const data = report.estimatedVsActual.map((row) => ({
    name: row.project.name,
    estimated: row.estimatedHours,
    actual: row.actualHours,
  }));

  return (
    <ReportChartCard
      className="lg:col-span-2"
      title="Estimated vs Actual"
      description="Task estimates and logged hours per project"
      isEmpty={data.length === 0}
      emptyMessage="No estimates or logged time in this period."
    >
      <ChartContainer config={estimateConfig} className={CHART_CLASS}>
        <BarChart
          data={data}
          layout="vertical"
          barGap={2}
          margin={{ top: 0, right: 8, bottom: 0, left: 0 }}
        >
          <CartesianGrid horizontal={false} strokeDasharray="3 3" />
          <XAxis type="number" tickLine={false} axisLine={false} />
          <YAxis
            type="category"
            dataKey="name"
            width={CATEGORY_AXIS_WIDTH}
            tickLine={false}
            axisLine={false}
          />
          <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
          {LEGEND}
          <Bar dataKey="estimated" fill="var(--color-estimated)" radius={4} barSize={10} />
          <Bar dataKey="actual" fill="var(--color-actual)" radius={4} barSize={10} />
        </BarChart>
      </ChartContainer>
    </ReportChartCard>
  );
}
