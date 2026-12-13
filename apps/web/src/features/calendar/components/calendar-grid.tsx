"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarEventChip } from "@/features/calendar/components/calendar-event-chip";
import { getMonthWeeks } from "@/lib/calendar";
import { formatDayHeading } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CalendarEvent } from "@/types/calendar";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Events shown in a day cell; the rest open from "+N more". */
const MAX_VISIBLE_EVENTS = 3;

interface CalendarGridProps {
  /** "YYYY-MM". */
  month: string;
  /** Today as an ISO date, highlighted in the grid. */
  today: string;
  eventsByDate: Map<string, CalendarEvent[]>;
}

/** Month grid (Monday–Sunday) for wider screens; days of other months are dimmed. */
export function CalendarGrid({ month, today, eventsByDate }: CalendarGridProps) {
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="grid grid-cols-7 border-b bg-muted/50" aria-hidden>
        {WEEKDAYS.map((weekday) => (
          <div key={weekday} className="px-2 py-2 text-xs font-medium text-muted-foreground">
            {weekday}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 [&>*:nth-child(7n)]:border-r-0">
        {getMonthWeeks(month)
          .flat()
          .map((date) => (
            <DayCell
              key={date}
              date={date}
              isToday={date === today}
              isOtherMonth={!date.startsWith(month)}
              events={eventsByDate.get(date) ?? []}
            />
          ))}
      </div>
    </Card>
  );
}

interface DayCellProps {
  date: string;
  isToday: boolean;
  isOtherMonth: boolean;
  events: CalendarEvent[];
}

function DayCell({ date, isToday, isOtherMonth, events }: DayCellProps) {
  const visible = events.slice(0, MAX_VISIBLE_EVENTS);
  const hiddenCount = events.length - visible.length;

  return (
    <div
      className={cn(
        "flex min-h-28 min-w-0 flex-col gap-1 border-r border-b p-1.5",
        isOtherMonth && "bg-muted/30",
      )}
    >
      <time
        dateTime={date}
        aria-label={formatDayHeading(date)}
        aria-current={isToday ? "date" : undefined}
        className={cn(
          "flex size-6 items-center justify-center rounded-full text-xs",
          isToday && "bg-primary font-semibold text-primary-foreground",
          !isToday && isOtherMonth && "text-muted-foreground/60",
        )}
      >
        {Number(date.slice(8, 10))}
      </time>
      {visible.length > 0 && (
        <ul className="flex flex-col gap-1">
          {visible.map((event) => (
            <li key={`${event.kind}-${event.id}`} className="min-w-0">
              <CalendarEventChip event={event} />
            </li>
          ))}
        </ul>
      )}
      {hiddenCount > 0 && <MoreEvents date={date} events={events} hiddenCount={hiddenCount} />}
    </div>
  );
}

interface MoreEventsProps {
  date: string;
  events: CalendarEvent[];
  hiddenCount: number;
}

/** "+N more" opens every event of the day. */
function MoreEvents({ date, events, hiddenCount }: MoreEventsProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 justify-start px-1.5 text-xs text-muted-foreground"
        >
          +{hiddenCount} more
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 p-3">
        <p className="mb-2 text-sm font-medium">{formatDayHeading(date)}</p>
        <ul className="flex flex-col gap-1">
          {events.map((event) => (
            <li key={`${event.kind}-${event.id}`} className="min-w-0">
              <CalendarEventChip event={event} className="py-1" />
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

/** Placeholder grid of the same size while events load. */
export function CalendarGridSkeleton() {
  return (
    <Card className="gap-0 overflow-hidden py-0" aria-busy="true" aria-label="Loading calendar">
      <div className="grid grid-cols-7 border-b bg-muted/50">
        {WEEKDAYS.map((weekday) => (
          <div key={weekday} className="px-2 py-2">
            <Skeleton className="h-3 w-8" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 [&>*:nth-child(7n)]:border-r-0">
        {Array.from({ length: 35 }, (_, index) => (
          <div key={index} className="flex min-h-28 flex-col gap-1.5 border-r border-b p-1.5">
            <Skeleton className="size-6 rounded-full" />
            {index % 4 === 1 && <Skeleton className="h-5 w-full" />}
          </div>
        ))}
      </div>
    </Card>
  );
}
