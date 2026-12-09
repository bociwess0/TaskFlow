"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useSearchParamsUpdater } from "@/hooks/use-search-params-updater";
import { canSeeTeamTimesheets } from "@/lib/project-access";

export type TimesheetView = "mine" | "team";

/**
 * Selected Timesheets tab: ?view=team is Team Overview, anything else My Entries. Team Overview
 * is only for admins and project managers; for a team member ?view=team gives My Entries.
 * Other params (?week=, ?project=) stay when the tab changes.
 */
export function useTimesheetView() {
  const searchParams = useSearchParams();
  const updateSearchParams = useSearchParamsUpdater();
  const { data: currentUser, isPending } = useCurrentUser();

  const canSeeTeam = currentUser ? canSeeTeamTimesheets(currentUser) : false;
  const view: TimesheetView = canSeeTeam && searchParams.get("view") === "team" ? "team" : "mine";

  const setView = useCallback(
    (next: TimesheetView) => updateSearchParams({ view: next === "team" ? "team" : undefined }),
    [updateSearchParams],
  );

  // Until the user is known the view can't be decided, so callers show a skeleton.
  return { view, setView, canSeeTeam, isPending };
}
