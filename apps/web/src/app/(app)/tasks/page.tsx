import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { MyTasksTable, MyTasksTableSkeleton } from "@/features/tasks/components/my-tasks-table";
import {
  MyTasksToolbar,
  MyTasksToolbarSkeleton,
} from "@/features/tasks/components/my-tasks-toolbar";

export const metadata: Metadata = {
  title: "My Tasks",
};

export default function TasksPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader title="My Tasks" description="Tasks assigned to you across all projects." />
      {/* Toolbar and table read search params, which are only known at request time. */}
      <Suspense
        fallback={
          <>
            <MyTasksToolbarSkeleton />
            <MyTasksTableSkeleton />
          </>
        }
      >
        <MyTasksToolbar />
        <MyTasksTable />
      </Suspense>
    </div>
  );
}
