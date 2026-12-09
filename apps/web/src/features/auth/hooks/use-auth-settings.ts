"use client";

import { useQuery } from "@tanstack/react-query";
import { getAuthSettings } from "@/services/auth-service";

export const authKeys = {
  all: ["auth"] as const,
  settings: () => [...authKeys.all, "settings"] as const,
};

/** Public settings for the sign-in pages, e.g. whether self-registration is allowed. */
export function useAuthSettings() {
  return useQuery({
    queryKey: authKeys.settings(),
    queryFn: getAuthSettings,
  });
}
