"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TeamTimesheetTable } from "@/features/timesheets/components/team-timesheet-table";
import {
  TimeEntriesTable,
  TimeEntriesTableSkeleton,
} from "@/features/timesheets/components/time-entries-table";
import { useTimesheetView } from "@/features/timesheets/hooks/use-timesheet-view";

// Line tabs in the primary color, as in the design (the same as on Resources).
const TRIGGER_CLASS = "flex-none px-3 data-active:text-primary after:bg-primary";

/**
 * My Entries / Team Overview tabs; the selected one is kept in ?view=. Team Overview is only
 * shown to admins and project managers.
 */
export function TimesheetViews() {
  const { view, setView, canSeeTeam, isPending } = useTimesheetView();

  if (isPending) {
    return <TimesheetViewsSkeleton />;
  }

  return (
    <Tabs
      value={view}
      onValueChange={(value) => setView(value === "team" ? "team" : "mine")}
      className="gap-4"
    >
      <TabsList variant="line" className="w-full justify-start rounded-none border-b">
        <TabsTrigger value="mine" className={TRIGGER_CLASS}>
          My Entries
        </TabsTrigger>
        {canSeeTeam && (
          <TabsTrigger value="team" className={TRIGGER_CLASS}>
            Team Overview
          </TabsTrigger>
        )}
      </TabsList>
      <TabsContent value="mine">
        <TimeEntriesTable />
      </TabsContent>
      {canSeeTeam && (
        <TabsContent value="team">
          <TeamTimesheetTable />
        </TabsContent>
      )}
    </Tabs>
  );
}

/** Shown until search params and the user are known; the default tab is My Entries. */
export function TimesheetViewsSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex h-8 items-center gap-4 border-b">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-24" />
      </div>
      <TimeEntriesTableSkeleton />
    </div>
  );
}
