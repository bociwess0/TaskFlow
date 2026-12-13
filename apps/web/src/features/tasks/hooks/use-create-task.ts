"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { taskKeys } from "@/features/tasks/hooks/use-project-tasks";
import { createTask } from "@/services/tasks-service";
import type { TaskInput } from "@/types/task";

/** Creates a task in the project; on success the board's task list is refetched. */
export function useCreateTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: TaskInput) => createTask({ ...input, projectId }),
    onSuccess: () => {
      toast.success("Task created");
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: taskKeys.projectList(projectId) }),
        // A task assigned to the user also shows in My Tasks.
        queryClient.invalidateQueries({ queryKey: taskKeys.mine() }),
      ]);
    },
    onError: (error) => {
      toast.error("Could not create the task.", { description: error.message });
    },
  });
}
