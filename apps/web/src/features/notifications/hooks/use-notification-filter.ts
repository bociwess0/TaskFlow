"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { useSearchParamsUpdater } from "@/hooks/use-search-params-updater";
import type { NotificationFilter } from "@/types/notification";

/** All / Unread tab in ?filter=unread; All is the default and keeps the URL clean. */
export function useNotificationFilter() {
  const searchParams = useSearchParams();
  const updateSearchParams = useSearchParamsUpdater();

  const filter: NotificationFilter = searchParams.get("filter") === "unread" ? "unread" : "all";

  const setFilter = useCallback(
    (next: NotificationFilter) =>
      updateSearchParams({ filter: next === "unread" ? "unread" : undefined }),
    [updateSearchParams],
  );

  return { filter, setFilter };
}
