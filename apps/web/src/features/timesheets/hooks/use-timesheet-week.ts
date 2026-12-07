"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { useSearchParamsUpdater } from "@/hooks/use-search-params-updater";
import { getWeekStart, isIsoDate, toIsoDate } from "@/lib/dates";

/** A Monday (YYYY-MM-DD) that is not after the current week. */
function isPastOrCurrentWeekStart(value: string | null, currentWeekStart: string): value is string {
  return (
    value !== null && isIsoDate(value) && getWeekStart(value) === value && value <= currentWeekStart
  );
}

/**
 * Selected Timesheets week in ?week= (its Monday). The current week is the default and leaves
 * the param out; unknown values, days that are not Mondays and future weeks give the current week.
 */
export function useTimesheetWeek() {
  const searchParams = useSearchParams();
  const updateSearchParams = useSearchParamsUpdater();

  const currentWeekStart = getWeekStart(toIsoDate(new Date()));
  const value = searchParams.get("week");
  const weekStart = isPastOrCurrentWeekStart(value, currentWeekStart) ? value : currentWeekStart;

  const setWeekStart = useCallback(
    (next: string) => updateSearchParams({ week: next === currentWeekStart ? undefined : next }),
    [updateSearchParams, currentWeekStart],
  );

  return {
    weekStart,
    currentWeekStart,
    isCurrentWeek: weekStart === currentWeekStart,
    setWeekStart,
  };
}
