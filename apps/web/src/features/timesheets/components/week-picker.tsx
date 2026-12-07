"use client";

import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useTimesheetWeek } from "@/features/timesheets/hooks/use-timesheet-week";
import { addWeeks } from "@/lib/dates";
import { formatWeekRange } from "@/lib/format";

/** How many weeks the menu offers, the current one included. */
const MENU_WEEKS = 8;

const ARROW_CLASS = "size-10 shrink-0 bg-card";
const RANGE_CLASS = "h-10 min-w-0 flex-1 justify-between gap-2 bg-card px-3 sm:w-68 sm:flex-none";

function weekLabel(index: number, weekStart: string): string {
  if (index === 0) return "This week";
  if (index === 1) return "Last week";
  return formatWeekRange(weekStart);
}

/** Week of the Timesheets page, kept in ?week=: previous / next arrows and the recent weeks. */
export function WeekPicker() {
  const { weekStart, currentWeekStart, isCurrentWeek, setWeekStart } = useTimesheetWeek();
  const menuWeeks = Array.from({ length: MENU_WEEKS }, (_, index) =>
    addWeeks(currentWeekStart, -index),
  );

  return (
    <div className="flex w-full items-center gap-2 sm:w-auto">
      <Button
        variant="outline"
        size="icon"
        className={ARROW_CLASS}
        aria-label="Previous week"
        onClick={() => setWeekStart(addWeeks(weekStart, -1))}
      >
        <ChevronLeft />
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className={RANGE_CLASS}>
            <span className="flex min-w-0 items-center gap-2">
              <CalendarDays className="text-muted-foreground" aria-hidden />
              <span className="truncate">{formatWeekRange(weekStart)}</span>
            </span>
            <ChevronDown className="text-muted-foreground" aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-(--radix-dropdown-menu-trigger-width)">
          <DropdownMenuRadioGroup value={weekStart} onValueChange={setWeekStart}>
            {menuWeeks.map((menuWeek, index) => (
              <DropdownMenuRadioItem key={menuWeek} value={menuWeek}>
                {weekLabel(index, menuWeek)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <Button
        variant="outline"
        size="icon"
        className={ARROW_CLASS}
        aria-label="Next week"
        // There are no future weeks to log time in.
        disabled={isCurrentWeek}
        onClick={() => setWeekStart(addWeeks(weekStart, 1))}
      >
        <ChevronRight />
      </Button>
    </div>
  );
}

/** Placeholder with the same size while the URL-driven picker loads on the client. */
export function WeekPickerSkeleton() {
  return (
    <div className="flex w-full items-center gap-2 sm:w-auto">
      <Skeleton className="size-10 shrink-0" />
      <Skeleton className="h-10 flex-1 sm:w-68 sm:flex-none" />
      <Skeleton className="size-10 shrink-0" />
    </div>
  );
}
