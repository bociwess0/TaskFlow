"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { settingsKeys } from "@/features/settings/hooks/use-profile";
import { teamKeys } from "@/features/team/hooks/use-team-members";
import { currentUserKey } from "@/hooks/use-current-user";
import { updateProfile } from "@/services/settings-service";
import type { UpdateProfileInput } from "@/types/settings";

/**
 * Saves the signed-in user's profile. The new name and photo show in the sidebar, the header
 * and the team list, so the current user and team members are refetched too.
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateProfileInput) => updateProfile(input),
    onSuccess: () => {
      toast.success("Profile saved");
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: settingsKeys.profile() }),
        queryClient.invalidateQueries({ queryKey: currentUserKey }),
        queryClient.invalidateQueries({ queryKey: teamKeys.all }),
      ]);
    },
    onError: (error) => {
      toast.error("Could not save the profile.", { description: error.message });
    },
  });
}
