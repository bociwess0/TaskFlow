import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { CalendarView, CalendarViewSkeleton } from "@/features/calendar/components/calendar-view";

export const metadata: Metadata = {
  title: "Calendar",
};

export default function CalendarPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader title="Calendar" description="Task and milestone deadlines by month." />
      {/* The month and the project filter come from search params, known only at request time. */}
      <Suspense fallback={<CalendarViewSkeleton />}>
        <CalendarView />
      </Suspense>
    </div>
  );
}
