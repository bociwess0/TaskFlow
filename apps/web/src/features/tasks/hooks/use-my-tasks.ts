"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { taskKeys } from "@/features/tasks/hooks/use-project-tasks";
import { getMyTasks } from "@/services/tasks-service";
import type { MyTaskFilters } from "@/types/task";

export function useMyTasks(filters: MyTaskFilters) {
  return useQuery({
    queryKey: taskKeys.myList(filters),
    queryFn: () => getMyTasks(filters),
    // Keep showing the current rows while a new search/filter loads.
    placeholderData: keepPreviousData,
  });
}
