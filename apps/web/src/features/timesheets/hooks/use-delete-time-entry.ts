"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { timesheetKeys } from "@/features/timesheets/hooks/use-my-timesheet";
import { deleteTimeEntry } from "@/services/timesheets-service";

/** Deletes one of the user's time entries; on success the timesheet is refetched. */
export function useDeleteTimeEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTimeEntry(id),
    onSuccess: () => {
      toast.success("Time entry deleted");
      return queryClient.invalidateQueries({ queryKey: timesheetKeys.all });
    },
    onError: (error) => {
      toast.error("Could not delete the time entry.", { description: error.message });
    },
  });
}
