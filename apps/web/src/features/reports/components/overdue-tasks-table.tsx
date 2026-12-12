import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { OverdueTaskItem } from "@/types/report";

const FIRST_CELL = "pl-4 sm:pl-6";
const LAST_CELL = "pr-4 text-right sm:pr-6";

/** Tasks due in the period that are late and not done, most days overdue first. */
export function OverdueTasksTable({ tasks }: { tasks: OverdueTaskItem[] }) {
  return (
    <Card className="gap-0 py-0">
      <CardHeader className="py-5">
        <CardTitle className="font-semibold">Overdue Tasks</CardTitle>
      </CardHeader>
      {tasks.length === 0 ? (
        <EmptyState
          icon={CircleCheck}
          message="No overdue tasks in this period."
          className="border-t pb-10"
        />
      ) : (
        // A minimum width keeps the columns readable; narrow screens scroll sideways.
        <Table className="min-w-2xl">
          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-transparent">
              <TableHead className={FIRST_CELL}>Task</TableHead>
              <TableHead>Project</TableHead>
              <TableHead>Assignee</TableHead>
              <TableHead>Due date</TableHead>
              <TableHead className={LAST_CELL}>Overdue</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.map((task) => (
              <TableRow key={task.id}>
                <TableCell className={cn(FIRST_CELL, "py-3 font-medium whitespace-normal")}>
                  <Link
                    href={`/projects/${task.project.id}/board?task=${encodeURIComponent(task.id)}`}
                    className="rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {task.title}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">{task.project.name}</TableCell>
                <TableCell>
                  {task.assignee ? (
                    <span className="flex items-center gap-2">
                      <UserAvatar user={task.assignee} size="sm" />
                      {task.assignee.name}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Unassigned</span>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">{formatDate(task.dueDate)}</TableCell>
                <TableCell className={cn(LAST_CELL, "font-medium text-danger tabular-nums")}>
                  {task.daysOverdue} {task.daysOverdue === 1 ? "day" : "days"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}
