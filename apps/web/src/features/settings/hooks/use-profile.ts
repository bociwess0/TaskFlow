"use client";

import { useQuery } from "@tanstack/react-query";
import { getProfile } from "@/services/settings-service";

export const settingsKeys = {
  all: ["settings"] as const,
  profile: () => [...settingsKeys.all, "profile"] as const,
  notifications: () => [...settingsKeys.all, "notifications"] as const,
  organization: () => [...settingsKeys.all, "organization"] as const,
};

/** The signed-in user's profile for Profile settings. */
export function useProfile() {
  return useQuery({
    queryKey: settingsKeys.profile(),
    queryFn: getProfile,
  });
}
