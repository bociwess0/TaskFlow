"use client";

import { Pencil, Trash2 } from "lucide-react";
import { type ReactNode, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TimeEntryDialog } from "@/features/timesheets/components/time-entry-dialog";
import { useDeleteTimeEntry } from "@/features/timesheets/hooks/use-delete-time-entry";
import { useMyTimesheet } from "@/features/timesheets/hooks/use-my-timesheet";
import { useTimesheetWeek } from "@/features/timesheets/hooks/use-timesheet-week";
import { formatDuration, formatShortIsoDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { TimeEntryListItem } from "@/types/timesheet";

const SKELETON_ROWS = 5;

const FIRST_CELL = "pl-4 sm:pl-6";
const LAST_CELL = "pr-4 text-right sm:pr-6";
const HOURS_CELL = "tabular-nums";
const DESCRIPTION_CELL = "max-w-64 truncate";

/** My Entries: the signed-in user's entries in the selected week, newest first. */
export function TimeEntriesTable() {
  const { weekStart } = useTimesheetWeek();
  const { data, isPending, isError, refetch } = useMyTimesheet(weekStart);
  const [editing, setEditing] = useState<TimeEntryListItem | null>(null);

  if (isPending) {
    return <TimeEntriesTableSkeleton />;
  }

  if (isError) {
    return (
      <TitledCard>
        <ErrorState message="Could not load time entries." onRetry={() => refetch()} />
      </TitledCard>
    );
  }

  if (data.entries.length === 0) {
    return (
      <TitledCard>
        <EmptyState message="No time entries this week" />
      </TitledCard>
    );
  }

  return (
    <>
      <TableCard>
        <TableBody>
          {data.entries.map((entry) => (
            <EntryRow key={entry.id} entry={entry} onEdit={() => setEditing(entry)} />
          ))}
        </TableBody>
      </TableCard>
      <TimeEntryDialog open={editing !== null} entry={editing} onClose={() => setEditing(null)} />
    </>
  );
}

export function TimeEntriesTableSkeleton() {
  return (
    <TableCard>
      <TableBody aria-busy="true" aria-label="Loading time entries">
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <EntryRowSkeleton key={index} />
        ))}
      </TableBody>
    </TableCard>
  );
}

function TitledCard({ children }: { children: ReactNode }) {
  return (
    <Card className="gap-0 py-0">
      {/* Same side padding as the table cells; border-b adds the bottom padding. */}
      <CardHeader className="border-b pt-4 sm:px-6">
        <CardTitle className="font-semibold">My Entries</CardTitle>
      </CardHeader>
      {children}
    </Card>
  );
}

function TableCard({ children }: { children: ReactNode }) {
  return (
    <TitledCard>
      {/* The table scrolls sideways on narrow screens. */}
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow className="hover:bg-transparent">
            <TableHead className={FIRST_CELL}>Date</TableHead>
            <TableHead>Project</TableHead>
            <TableHead>Task</TableHead>
            <TableHead>Hours</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Description</TableHead>
            <TableHead className={LAST_CELL}>Actions</TableHead>
          </TableRow>
        </TableHeader>
        {children}
      </Table>
    </TitledCard>
  );
}

interface EntryRowProps {
  entry: TimeEntryListItem;
  onEdit: () => void;
}

function EntryRow({ entry, onEdit }: EntryRowProps) {
  return (
    <TableRow>
      <TableCell className={cn(FIRST_CELL, "py-3")}>{formatShortIsoDate(entry.date)}</TableCell>
      <TableCell>{entry.projectName}</TableCell>
      <TableCell className={cn(!entry.taskTitle && "text-muted-foreground")}>
        {entry.taskTitle ?? "—"}
      </TableCell>
      <TableCell className={HOURS_CELL}>{formatDuration(entry.minutes)}</TableCell>
      <TableCell>
        <StatusBadge status={entry.type} />
      </TableCell>
      <TableCell className={DESCRIPTION_CELL} title={entry.description}>
        {entry.description}
      </TableCell>
      <TableCell className={LAST_CELL}>
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="icon-sm" aria-label="Edit entry" onClick={onEdit}>
            <Pencil />
          </Button>
          <DeleteEntryAction entryId={entry.id} />
        </div>
      </TableCell>
    </TableRow>
  );
}

/** Delete with a second-click confirmation, like deactivating a member. */
function DeleteEntryAction({ entryId }: { entryId: string }) {
  const deleteEntry = useDeleteTimeEntry();
  const [confirming, setConfirming] = useState(false);
  const { isPending } = deleteEntry;

  if (!confirming) {
    return (
      <Button
        variant="outline"
        size="icon-sm"
        className="text-danger hover:text-danger"
        aria-label="Delete entry"
        onClick={() => setConfirming(true)}
      >
        <Trash2 />
      </Button>
    );
  }

  return (
    <div className="flex justify-end gap-2">
      <Button
        variant="outline"
        size="sm"
        // The delete icon is gone, so focus moves to the safe choice.
        autoFocus
        disabled={isPending}
        onClick={() => setConfirming(false)}
      >
        Cancel
      </Button>
      <Button
        variant="destructive"
        size="sm"
        disabled={isPending}
        onClick={() => deleteEntry.mutate(entryId, { onError: () => setConfirming(false) })}
      >
        {isPending ? "Deleting..." : "Delete"}
      </Button>
    </div>
  );
}

/** Mirrors EntryRow so the table doesn't jump when data arrives. */
function EntryRowSkeleton() {
  return (
    <TableRow className="hover:bg-transparent" aria-hidden>
      <TableCell className={cn(FIRST_CELL, "py-3")}>
        <Skeleton className="h-4 w-12" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-28" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-24" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-14" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-6 w-20 rounded-md" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-40" />
      </TableCell>
      <TableCell className={LAST_CELL}>
        <div className="flex justify-end gap-2">
          <Skeleton className="size-7 rounded-md" />
          <Skeleton className="size-7 rounded-md" />
        </div>
      </TableCell>
    </TableRow>
  );
}
