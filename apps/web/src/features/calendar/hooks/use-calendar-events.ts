"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getCalendarEvents } from "@/services/calendar-service";
import type { CalendarParams } from "@/types/calendar";

export const calendarKeys = {
  all: ["calendar"] as const,
  month: (params: CalendarParams) => [...calendarKeys.all, params] as const,
};

export function useCalendarEvents(params: CalendarParams) {
  return useQuery({
    queryKey: calendarKeys.month(params),
    queryFn: () => getCalendarEvents(params),
    // Keep the current month on screen while the next one loads.
    placeholderData: keepPreviousData,
  });
}
