"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { useSearchParamsUpdater } from "@/hooks/use-search-params-updater";
import { hasActiveMyTaskFilters, TASK_DUE_FILTERS } from "@/lib/task-filters";
import { TASK_PRIORITIES } from "@/lib/task-priority";
import { TASK_STATUSES } from "@/lib/task-status";
import type { MyTaskFilters, MyTaskStatusFilter } from "@/types/task";

const STATUS_FILTERS: MyTaskStatusFilter[] = ["all", ...TASK_STATUSES];

function isOneOf<T extends string>(values: readonly T[], value: string | null): value is T {
  return values.some((item) => item === value);
}

/**
 * Reads ?q=&status=&priority=&project=&due= and ignores unknown values, so a bad link still
 * renders. Without ?status= only open tasks are shown (?status=all shows done ones too).
 * An unknown project simply matches no task.
 */
function parseFilters(searchParams: URLSearchParams): MyTaskFilters {
  const q = searchParams.get("q")?.trim();
  const status = searchParams.get("status");
  const priority = searchParams.get("priority");
  const due = searchParams.get("due");

  return {
    q: q || undefined,
    status: isOneOf(STATUS_FILTERS, status) ? status : undefined,
    priority: isOneOf(TASK_PRIORITIES, priority) ? priority : undefined,
    projectId: searchParams.get("project") || undefined,
    due: isOneOf(TASK_DUE_FILTERS, due) ? due : undefined,
  };
}

/** My Tasks search and filters, kept in the URL so they survive refresh and can be shared. */
export function useMyTaskFilters() {
  const searchParams = useSearchParams();
  const updateSearchParams = useSearchParamsUpdater();

  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  const setFilters = useCallback(
    (patch: Partial<MyTaskFilters>) => {
      const { projectId, ...rest } = patch;
      // The URL calls it ?project=; a patch with projectId: undefined removes it.
      updateSearchParams({ ...rest, ...("projectId" in patch && { project: projectId }) });
    },
    [updateSearchParams],
  );

  const clearFilters = useCallback(
    () =>
      updateSearchParams({
        q: undefined,
        status: undefined,
        priority: undefined,
        project: undefined,
        due: undefined,
      }),
    [updateSearchParams],
  );

  return { filters, setFilters, clearFilters, hasFilters: hasActiveMyTaskFilters(filters) };
}
