"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { useSearchParamsUpdater } from "@/hooks/use-search-params-updater";
import { isMonth, toMonth } from "@/lib/calendar";

/**
 * Calendar month in ?month=YYYY-MM and project in ?project=. The current month is the default
 * and leaves the param out; an invalid month gives the current one.
 */
export function useCalendarFilters() {
  const searchParams = useSearchParams();
  const updateSearchParams = useSearchParamsUpdater();

  const currentMonth = toMonth(new Date());
  const value = searchParams.get("month");
  const month = value && isMonth(value) ? value : currentMonth;
  const projectId = searchParams.get("project") || undefined;

  const setMonth = useCallback(
    (next: string) => updateSearchParams({ month: next === currentMonth ? undefined : next }),
    [updateSearchParams, currentMonth],
  );

  const setProjectId = useCallback(
    (next: string | undefined) => updateSearchParams({ project: next }),
    [updateSearchParams],
  );

  return {
    month,
    currentMonth,
    isCurrentMonth: month === currentMonth,
    setMonth,
    projectId,
    setProjectId,
  };
}
