"use client";

import { CircleCheck, Flag, SearchX } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TaskDueDate } from "@/features/tasks/components/task-due-date";
import { TaskLabels } from "@/features/tasks/components/task-labels";
import { useMyTaskFilters } from "@/features/tasks/hooks/use-my-task-filters";
import { useMyTasks } from "@/features/tasks/hooks/use-my-tasks";
import { TASK_PRIORITY_LABEL, TASK_PRIORITY_TEXT_CLASS } from "@/lib/task-priority";
import { cn } from "@/lib/utils";
import type { MyTask } from "@/types/task";

const SKELETON_ROWS = 6;

const FIRST_CELL = "pl-4 sm:pl-6";
const LAST_CELL = "pr-4 sm:pr-6";

/** The project board with the task's details panel open. */
function getTaskHref(task: Pick<MyTask, "id" | "projectId">): string {
  return `/projects/${task.projectId}/board?task=${encodeURIComponent(task.id)}`;
}

export function MyTasksTable() {
  const { filters, hasFilters, clearFilters } = useMyTaskFilters();
  const { data, isPending, isError, isPlaceholderData, refetch } = useMyTasks(filters);

  if (isPending) {
    return <MyTasksTableSkeleton />;
  }

  if (isError) {
    return (
      <Card className="py-12">
        <ErrorState message="Could not load your tasks." onRetry={() => refetch()} />
      </Card>
    );
  }

  if (data.tasks.length === 0) {
    return (
      <Card className="py-12">
        {/* Projects come from all the user's tasks, so none means nothing is assigned at all. */}
        {data.projects.length === 0 ? (
          <EmptyState message="No tasks are assigned to you" />
        ) : hasFilters ? (
          <EmptyState
            icon={SearchX}
            message="No tasks match your filters"
            action={
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          // Default view (open tasks only) and every assigned task is done.
          <EmptyState
            icon={CircleCheck}
            message="You're all caught up. No open tasks are assigned to you."
            action={
              <Button variant="outline" asChild>
                <Link href="/tasks?status=all">Show all statuses</Link>
              </Button>
            }
          />
        )}
      </Card>
    );
  }

  return (
    <TableCard>
      <TableBody
        className={cn("transition-opacity", isPlaceholderData && "opacity-60")}
        aria-busy={isPlaceholderData}
      >
        {data.tasks.map((task) => (
          <TaskRow key={task.id} task={task} />
        ))}
      </TableBody>
    </TableCard>
  );
}

export function MyTasksTableSkeleton() {
  return (
    <TableCard>
      <TableBody aria-busy="true" aria-label="Loading your tasks">
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <TaskRowSkeleton key={index} />
        ))}
      </TableBody>
    </TableCard>
  );
}

function TableCard({ children }: { children: ReactNode }) {
  return (
    <Card className="gap-0 py-0">
      {/* A minimum width keeps the columns readable; narrow screens scroll sideways. */}
      <Table className="min-w-3xl">
        <TableHeader className="bg-muted/50">
          <TableRow className="hover:bg-transparent">
            <TableHead className={FIRST_CELL}>Task</TableHead>
            <TableHead>Project</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead className={LAST_CELL}>Due date</TableHead>
          </TableRow>
        </TableHeader>
        {children}
      </Table>
    </Card>
  );
}

function TaskRow({ task }: { task: MyTask }) {
  const router = useRouter();
  const href = getTaskHref(task);

  return (
    // The whole row opens the task; the title link keeps it reachable by keyboard.
    <TableRow className="cursor-pointer" onClick={() => router.push(href)}>
      <TableCell className={cn(FIRST_CELL, "py-3 whitespace-normal")}>
        <div className="flex flex-col gap-1.5">
          <Link
            href={href}
            onClick={(event) => event.stopPropagation()}
            className="rounded-sm font-medium outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {task.title}
          </Link>
          <TaskLabels labels={task.labels} />
        </div>
      </TableCell>
      <TableCell className="text-muted-foreground">{task.projectName}</TableCell>
      <TableCell>
        <StatusBadge status={task.status} />
      </TableCell>
      <TableCell>
        <span className="flex items-center gap-1.5">
          <Flag
            className={cn("size-3.5 fill-current", TASK_PRIORITY_TEXT_CLASS[task.priority])}
            aria-hidden
          />
          {TASK_PRIORITY_LABEL[task.priority]}
        </span>
      </TableCell>
      <TableCell className={LAST_CELL}>
        {task.dueDate ? (
          <TaskDueDate task={task} className="text-sm" />
        ) : (
          <span className="text-muted-foreground">
            <span aria-hidden>—</span>
            <span className="sr-only">No due date</span>
          </span>
        )}
      </TableCell>
    </TableRow>
  );
}

/** Mirrors TaskRow so the table doesn't jump when data arrives. */
function TaskRowSkeleton() {
  return (
    <TableRow className="hover:bg-transparent" aria-hidden>
      <TableCell className={cn(FIRST_CELL, "py-3")}>
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-5 w-20 rounded-md" />
        </div>
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-32" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-6 w-20 rounded-md" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-4 w-16" />
      </TableCell>
      <TableCell className={LAST_CELL}>
        <Skeleton className="h-4 w-14" />
      </TableCell>
    </TableRow>
  );
}
