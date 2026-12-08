"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { resourceKeys } from "@/features/resources/hooks/use-resource-overview";
import { settingsKeys } from "@/features/settings/hooks/use-profile";
import {
  getOrganizationSettings,
  updateOrganizationSettings,
} from "@/services/organization-service";
import type { OrganizationSettings } from "@/types/settings";

export function useOrganizationSettings() {
  return useQuery({
    queryKey: settingsKeys.organization(),
    queryFn: getOrganizationSettings,
  });
}

/** Saves organization settings; Resources is refetched, so it shows the new statuses at once. */
export function useUpdateOrganizationSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: OrganizationSettings) => updateOrganizationSettings(settings),
    onSuccess: () => {
      toast.success("Organization settings saved");
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: settingsKeys.organization() }),
        queryClient.invalidateQueries({ queryKey: resourceKeys.all }),
      ]);
    },
    onError: (error) => {
      toast.error("Could not save organization settings.", { description: error.message });
    },
  });
}
