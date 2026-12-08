"use client";

import type { ReactNode } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useTeamProjectFilter } from "@/features/timesheets/hooks/use-team-project-filter";
import { useTeamTimesheet } from "@/features/timesheets/hooks/use-team-timesheet";
import { useTimesheetWeek } from "@/features/timesheets/hooks/use-timesheet-week";
import { addDays, parseIsoDate, toIsoDate } from "@/lib/dates";
import { formatDuration, formatShortIsoDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { isClientError } from "@/services/api-error";
import type { Project } from "@/types/project";
import type { TeamMemberWeek } from "@/types/timesheet";

const SKELETON_ROWS = 5;
const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Select value for all managed projects; Select items can't have an empty value. */
const ALL_PROJECTS = "all";

const FIRST_CELL = "pl-4 sm:pl-6";
const NUMBER_CELL = "text-right tabular-nums";
const LAST_CELL = "pr-4 sm:pr-6";

/** Hours or a dash for zero, so empty days stand out less than logged ones. */
function formatHours(minutes: number): string {
  return minutes > 0 ? formatDuration(minutes) : "—";
}

/**
 * Team Overview: logged hours per day of every member of the projects the user manages, with
 * the week total next to the planned hours from allocations.
 */
export function TeamTimesheetTable() {
  const { weekStart } = useTimesheetWeek();
  const { projectId, setProjectId } = useTeamProjectFilter();
  const { data, isPending, isError, error, refetch } = useTeamTimesheet(weekStart, projectId);

  if (isPending) {
    return <TeamTimesheetTableSkeleton weekStart={weekStart} />;
  }

  if (isError) {
    // An unknown project or one the user doesn't manage (e.g. an old link): retrying won't help.
    return (
      <TitledCard>
        {projectId && isClientError(error) ? (
          <EmptyState
            message="You can't see the timesheet of this project."
            action={
              <Button variant="outline" size="sm" onClick={() => setProjectId(undefined)}>
                Show all projects
              </Button>
            }
          />
        ) : (
          <ErrorState message="Could not load team timesheet." onRetry={() => refetch()} />
        )}
      </TitledCard>
    );
  }

  const filter = (
    <ProjectFilter projects={data.projects} value={projectId} onChange={setProjectId} />
  );

  if (data.projects.length === 0) {
    return (
      <TitledCard>
        <EmptyState message="You don't manage any active projects" />
      </TitledCard>
    );
  }

  if (data.members.length === 0) {
    return (
      <TitledCard action={filter}>
        <EmptyState message="No members on this project" />
      </TitledCard>
    );
  }

  return (
    <TableCard weekStart={weekStart} action={filter}>
      <TooltipProvider>
        <TableBody>
          {data.members.map((row) => (
            <MemberRow key={row.member.id} row={row} />
          ))}
        </TableBody>
      </TooltipProvider>
    </TableCard>
  );
}

export function TeamTimesheetTableSkeleton({ weekStart }: { weekStart?: string }) {
  return (
    <TableCard weekStart={weekStart} action={<Skeleton className="h-10 w-full sm:w-56" />}>
      <TableBody aria-busy="true" aria-label="Loading team timesheet">
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <MemberRowSkeleton key={index} />
        ))}
      </TableBody>
    </TableCard>
  );
}

interface ProjectFilterProps {
  projects: Pick<Project, "id" | "name">[];
  value: string | undefined;
  onChange: (projectId: string | undefined) => void;
}

/** All projects the user manages, or one of them (?project=). */
function ProjectFilter({ projects, value, onChange }: ProjectFilterProps) {
  return (
    <Select
      value={value ?? ALL_PROJECTS}
      onValueChange={(next) => onChange(next === ALL_PROJECTS ? undefined : next)}
    >
      <SelectTrigger
        aria-label="Project"
        className="w-full bg-card px-3 data-[size=default]:h-10 sm:w-56"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="end">
        <SelectItem value={ALL_PROJECTS}>All projects</SelectItem>
        {projects.map((project) => (
          <SelectItem key={project.id} value={project.id}>
            {project.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface TitledCardProps {
  children: ReactNode;
  /** Shown next to the title (below it on mobile). */
  action?: ReactNode;
}

function TitledCard({ children, action }: TitledCardProps) {
  return (
    <Card className="gap-0 py-0">
      <CardHeader className="flex flex-col gap-3 border-b pt-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <CardTitle className="font-semibold">Team Hours</CardTitle>
        {action}
      </CardHeader>
      {children}
    </Card>
  );
}

interface TableCardProps {
  children: ReactNode;
  /** Monday of the week; the day headers show its dates (placeholders while unknown). */
  weekStart?: string;
  action?: ReactNode;
}

function TableCard({ children, weekStart, action }: TableCardProps) {
  return (
    <TitledCard action={action}>
      {/* The table scrolls sideways on narrow screens. */}
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow className="hover:bg-transparent">
            <TableHead className={FIRST_CELL}>Member</TableHead>
            {DAY_LABELS.map((label, day) => (
              <TableHead key={label} className={NUMBER_CELL}>
                {label}
                {weekStart ? (
                  <span className="block text-xs font-normal text-muted-foreground">
                    {formatShortIsoDate(toIsoDate(addDays(parseIsoDate(weekStart), day)))}
                  </span>
                ) : (
                  <Skeleton className="mt-1 ml-auto h-3 w-10" />
                )}
              </TableHead>
            ))}
            <TableHead className={NUMBER_CELL}>Total</TableHead>
            <TableHead className={cn(NUMBER_CELL, LAST_CELL)}>Planned</TableHead>
          </TableRow>
        </TableHeader>
        {children}
      </Table>
    </TitledCard>
  );
}

function MemberRow({ row }: { row: TeamMemberWeek }) {
  const { member, dailyMinutes, totalMinutes, plannedMinutes } = row;
  const overPlan = totalMinutes > plannedMinutes;

  return (
    <TableRow>
      <TableCell className={cn(FIRST_CELL, "py-3")}>
        <div className="flex items-center gap-3">
          <UserAvatar user={member} />
          <div className="flex min-w-0 flex-col">
            <span className="font-medium">{member.name}</span>
            <span className="text-xs text-muted-foreground">{member.jobTitle}</span>
          </div>
        </div>
      </TableCell>
      {dailyMinutes.map((minutes, day) => (
        <TableCell
          key={DAY_LABELS[day]}
          className={cn(NUMBER_CELL, minutes === 0 && "text-muted-foreground")}
        >
          {formatHours(minutes)}
        </TableCell>
      ))}
      <TableCell className={cn(NUMBER_CELL, "font-medium")}>
        {overPlan ? (
          <Tooltip>
            <TooltipTrigger asChild>
              {/* Focusable, so keyboard users can open the tooltip too. */}
              <span
                tabIndex={0}
                className="rounded-sm text-warning outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {formatDuration(totalMinutes)}
                <span className="sr-only"> (logged more than planned)</span>
              </span>
            </TooltipTrigger>
            <TooltipContent>Logged more than planned</TooltipContent>
          </Tooltip>
        ) : (
          formatHours(totalMinutes)
        )}
      </TableCell>
      <TableCell
        className={cn(NUMBER_CELL, LAST_CELL, plannedMinutes === 0 && "text-muted-foreground")}
      >
        {formatHours(plannedMinutes)}
      </TableCell>
    </TableRow>
  );
}

/** Mirrors MemberRow so the table doesn't jump when data arrives. */
function MemberRowSkeleton() {
  return (
    <TableRow className="hover:bg-transparent" aria-hidden>
      <TableCell className={cn(FIRST_CELL, "py-3")}>
        <div className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-full" />
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
      </TableCell>
      {DAY_LABELS.map((label) => (
        <TableCell key={label} className={NUMBER_CELL}>
          <Skeleton className="ml-auto h-4 w-12" />
        </TableCell>
      ))}
      <TableCell className={NUMBER_CELL}>
        <Skeleton className="ml-auto h-4 w-14" />
      </TableCell>
      <TableCell className={cn(NUMBER_CELL, LAST_CELL)}>
        <Skeleton className="ml-auto h-4 w-14" />
      </TableCell>
    </TableRow>
  );
}
