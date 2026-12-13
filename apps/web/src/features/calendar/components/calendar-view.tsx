"use client";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  CalendarAgenda,
  CalendarAgendaSkeleton,
} from "@/features/calendar/components/calendar-agenda";
import { CalendarGrid, CalendarGridSkeleton } from "@/features/calendar/components/calendar-grid";
import {
  CalendarToolbar,
  CalendarToolbarSkeleton,
} from "@/features/calendar/components/calendar-toolbar";
import { useCalendarEvents } from "@/features/calendar/hooks/use-calendar-events";
import { useCalendarFilters } from "@/features/calendar/hooks/use-calendar-filters";
import { groupEventsByDate } from "@/lib/calendar";
import { toIsoDate } from "@/lib/dates";
import { formatMonthYear } from "@/lib/format";
import { cn } from "@/lib/utils";
import { isClientError } from "@/services/api-error";

/** Toolbar and the month: a grid on wider screens, a list of days on mobile. */
export function CalendarView() {
  const { month, projectId, setProjectId } = useCalendarFilters();
  const { data, isPending, isError, error, isPlaceholderData, refetch } = useCalendarEvents({
    month,
    projectId,
  });
  const today = toIsoDate(new Date());

  if (isPending) {
    return (
      <>
        <CalendarToolbar projects={[]} />
        <CalendarBodySkeleton />
      </>
    );
  }

  if (isError) {
    return (
      <>
        <CalendarToolbar projects={[]} />
        <Card className="py-12">
          {/* A project outside the user's scope (e.g. an old link): retrying won't help. */}
          {projectId && isClientError(error) ? (
            <EmptyState
              message="You can't see the calendar of this project."
              action={
                <Button variant="outline" size="sm" onClick={() => setProjectId(undefined)}>
                  Show all projects
                </Button>
              }
            />
          ) : (
            <ErrorState message="Could not load the calendar." onRetry={() => refetch()} />
          )}
        </Card>
      </>
    );
  }

  const eventsByDate = groupEventsByDate(data.events);

  return (
    <>
      <CalendarToolbar projects={data.projects} />
      <div
        className={cn("transition-opacity", isPlaceholderData && "opacity-60")}
        aria-busy={isPlaceholderData}
      >
        <div className="hidden md:block">
          {data.events.length === 0 && (
            <p className="mb-3 text-sm text-muted-foreground" role="status">
              No deadlines in {formatMonthYear(month)}.
            </p>
          )}
          <CalendarGrid month={month} today={today} eventsByDate={eventsByDate} />
        </div>
        <div className="md:hidden">
          <CalendarAgenda today={today} eventsByDate={eventsByDate} />
        </div>
      </div>
    </>
  );
}

function CalendarBodySkeleton() {
  return (
    <>
      <div className="hidden md:block">
        <CalendarGridSkeleton />
      </div>
      <div className="md:hidden">
        <CalendarAgendaSkeleton />
      </div>
    </>
  );
}

/** Shown until search params are known. */
export function CalendarViewSkeleton() {
  return (
    <>
      <CalendarToolbarSkeleton />
      <CalendarBodySkeleton />
    </>
  );
}
