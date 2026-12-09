"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { settingsKeys } from "@/features/settings/hooks/use-profile";
import { teamKeys } from "@/features/team/hooks/use-team-members";
import { currentUserKey } from "@/hooks/use-current-user";
import { changeEmail } from "@/services/settings-service";
import type { ChangeEmailInput } from "@/types/settings";

/**
 * Changes the signed-in user's e-mail; the profile, the current user and the team list are
 * refetched. A wrong password or a taken e-mail is shown under its field, so there is no
 * error toast.
 */
export function useChangeEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ChangeEmailInput) => changeEmail(input),
    onSuccess: () => {
      toast.success("Email updated");
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: settingsKeys.profile() }),
        queryClient.invalidateQueries({ queryKey: currentUserKey }),
        queryClient.invalidateQueries({ queryKey: teamKeys.all }),
      ]);
    },
  });
}
