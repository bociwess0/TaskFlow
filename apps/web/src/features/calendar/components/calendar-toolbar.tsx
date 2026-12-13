"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useCalendarFilters } from "@/features/calendar/hooks/use-calendar-filters";
import { addMonths } from "@/lib/calendar";
import { formatMonthYear } from "@/lib/format";
import type { Project } from "@/types/project";

/** Select value for every project in scope; Select items can't have an empty value. */
const ALL_PROJECTS = "all";

interface CalendarToolbarProps {
  /** Projects in the user's scope; empty while loading. */
  projects: Pick<Project, "id" | "name">[];
}

/** Month title with previous / next / Today, and the project filter (all in the URL). */
export function CalendarToolbar({ projects }: CalendarToolbarProps) {
  const { month, currentMonth, isCurrentMonth, setMonth, projectId, setProjectId } =
    useCalendarFilters();

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          className="size-10 shrink-0 bg-card"
          aria-label="Previous month"
          onClick={() => setMonth(addMonths(month, -1))}
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="size-10 shrink-0 bg-card"
          aria-label="Next month"
          onClick={() => setMonth(addMonths(month, 1))}
        >
          <ChevronRight />
        </Button>
        <h2
          className="min-w-0 flex-1 truncate px-1 text-lg font-semibold sm:flex-none"
          aria-live="polite"
        >
          {formatMonthYear(month)}
        </h2>
        <Button
          variant="outline"
          className="h-10 bg-card"
          disabled={isCurrentMonth}
          onClick={() => setMonth(currentMonth)}
        >
          Today
        </Button>
      </div>

      <Select
        value={projectId ?? ALL_PROJECTS}
        onValueChange={(value) => setProjectId(value === ALL_PROJECTS ? undefined : value)}
      >
        <SelectTrigger
          aria-label="Filter by project"
          className="w-full bg-card px-3 data-[size=default]:h-10 sm:w-56"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="end">
          <SelectItem value={ALL_PROJECTS}>All projects</SelectItem>
          {projects.map((project) => (
            <SelectItem key={project.id} value={project.id}>
              {project.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/** Placeholder while the URL-driven toolbar loads on the client. */
export function CalendarToolbarSkeleton() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2">
        <Skeleton className="size-10" />
        <Skeleton className="size-10" />
        <Skeleton className="h-6 w-36" />
        <Skeleton className="h-10 w-16" />
      </div>
      <Skeleton className="h-10 w-full sm:w-56" />
    </div>
  );
}
