"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { timesheetKeys } from "@/features/timesheets/hooks/use-my-timesheet";
import { getTeamTimesheet } from "@/services/timesheets-service";

/**
 * Team Overview for the week that starts on `weekStart`: every project the user manages, or
 * only `projectId`.
 */
export function useTeamTimesheet(weekStart: string, projectId?: string) {
  return useQuery({
    queryKey: timesheetKeys.teamWeek(weekStart, projectId),
    queryFn: () => getTeamTimesheet({ weekStart, projectId }),
    // Keep showing the current week or project while another one loads.
    placeholderData: keepPreviousData,
  });
}
