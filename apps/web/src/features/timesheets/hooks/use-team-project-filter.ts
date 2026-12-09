"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { useSearchParamsUpdater } from "@/hooks/use-search-params-updater";

/** Project filter of Team Overview in ?project=; all managed projects when it's missing. */
export function useTeamProjectFilter() {
  const searchParams = useSearchParams();
  const updateSearchParams = useSearchParamsUpdater();

  const projectId = searchParams.get("project") || undefined;

  const setProjectId = useCallback(
    (next: string | undefined) => updateSearchParams({ project: next }),
    [updateSearchParams],
  );

  return { projectId, setProjectId };
}
