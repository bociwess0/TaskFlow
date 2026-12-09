import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { AddTimeEntryButton } from "@/features/timesheets/components/time-entry-dialog";
import {
  TimesheetSummary,
  TimesheetSummarySkeleton,
} from "@/features/timesheets/components/timesheet-summary";
import {
  TimesheetViews,
  TimesheetViewsSkeleton,
} from "@/features/timesheets/components/timesheet-views";
import { WeekPicker, WeekPickerSkeleton } from "@/features/timesheets/components/week-picker";

export const metadata: Metadata = {
  title: "Timesheets",
};

// The week picker and everything below the title read ?week= (and ?view=, ?project=), which is only known at request
// time, so they render behind Suspense with skeletons of the same size.
export default function TimesheetsPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        title="Timesheets"
        description="Track your work hours and manage time entries."
        actions={
          <>
            <Suspense fallback={<WeekPickerSkeleton />}>
              <WeekPicker />
            </Suspense>
            <AddTimeEntryButton />
          </>
        }
      />
      <Suspense
        fallback={
          <>
            <TimesheetSummarySkeleton />
            <TimesheetViewsSkeleton />
          </>
        }
      >
        <TimesheetSummary />
        <TimesheetViews />
      </Suspense>
    </div>
  );
}
