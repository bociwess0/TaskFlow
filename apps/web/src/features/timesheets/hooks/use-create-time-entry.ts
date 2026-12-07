"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { timesheetKeys } from "@/features/timesheets/hooks/use-my-timesheet";
import { createTimeEntry } from "@/services/timesheets-service";
import type { TimeEntryInput } from "@/types/timesheet";

/**
 * Logs time for the signed-in user; on success the timesheet is refetched. A rejected entry
 * (e.g. more than 24 h on the day) is shown by the dialog, so there is no error toast.
 */
export function useCreateTimeEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: TimeEntryInput) => createTimeEntry(input),
    onSuccess: () => {
      toast.success("Time entry added");
      return queryClient.invalidateQueries({ queryKey: timesheetKeys.all });
    },
  });
}
