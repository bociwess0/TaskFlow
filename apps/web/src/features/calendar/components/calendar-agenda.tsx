import { CalendarDays } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarEventChip } from "@/features/calendar/components/calendar-event-chip";
import { formatDayHeading } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CalendarEvent } from "@/types/calendar";

interface CalendarAgendaProps {
  today: string;
  /** Only days with events, in date order. */
  eventsByDate: Map<string, CalendarEvent[]>;
}

/** Mobile view: a list of the month's days that have deadlines. */
export function CalendarAgenda({ today, eventsByDate }: CalendarAgendaProps) {
  if (eventsByDate.size === 0) {
    return (
      <Card className="py-12">
        <EmptyState icon={CalendarDays} message="No deadlines this month" />
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {[...eventsByDate].map(([date, events]) => (
        <section key={date} aria-labelledby={`calendar-day-${date}`}>
          <h3
            id={`calendar-day-${date}`}
            className={cn(
              "mb-2 text-sm font-medium",
              date === today ? "text-primary" : "text-muted-foreground",
            )}
          >
            {formatDayHeading(date)}
            {date === today && " · Today"}
          </h3>
          <Card className="gap-2 px-3 py-3">
            <ul className="flex flex-col gap-1.5">
              {events.map((event) => (
                <li key={`${event.kind}-${event.id}`} className="flex min-w-0 flex-col gap-0.5">
                  <CalendarEventChip event={event} className="py-1 text-sm" />
                  <span className="truncate pl-1.5 text-xs text-muted-foreground">
                    {event.projectName}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      ))}
    </div>
  );
}

export function CalendarAgendaSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading calendar">
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="flex flex-col gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </div>
      ))}
    </div>
  );
}
