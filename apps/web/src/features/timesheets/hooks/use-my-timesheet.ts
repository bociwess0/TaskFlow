"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getMyTimesheet } from "@/services/timesheets-service";

export const timesheetKeys = {
  all: ["timesheets"] as const,
  myWeeks: () => [...timesheetKeys.all, "me"] as const,
  myWeek: (weekStart: string) => [...timesheetKeys.myWeeks(), { weekStart }] as const,
  teamWeeks: () => [...timesheetKeys.all, "team"] as const,
  teamWeek: (weekStart: string, projectId?: string) =>
    [...timesheetKeys.teamWeeks(), { weekStart, projectId }] as const,
};

/** The signed-in user's timesheet for the week that starts on `weekStart` (a Monday). */
export function useMyTimesheet(weekStart: string) {
  return useQuery({
    queryKey: timesheetKeys.myWeek(weekStart),
    queryFn: () => getMyTimesheet({ weekStart }),
    // Keep showing the current week while another one loads.
    placeholderData: keepPreviousData,
  });
}
