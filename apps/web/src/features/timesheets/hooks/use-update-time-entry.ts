"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { timesheetKeys } from "@/features/timesheets/hooks/use-my-timesheet";
import { updateTimeEntry } from "@/services/timesheets-service";
import type { TimeEntryInput } from "@/types/timesheet";

interface UpdateTimeEntryVariables {
  id: string;
  input: TimeEntryInput;
}

/**
 * Changes one of the user's time entries; on success the timesheet is refetched. A rejected
 * change (e.g. more than 24 h on the day) is shown by the dialog, so there is no error toast.
 */
export function useUpdateTimeEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: UpdateTimeEntryVariables) => updateTimeEntry(id, input),
    onSuccess: () => {
      toast.success("Time entry updated");
      return queryClient.invalidateQueries({ queryKey: timesheetKeys.all });
    },
  });
}
