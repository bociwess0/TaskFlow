"use client";

import { useQuery } from "@tanstack/react-query";
import { getCurrentUser } from "@/services/auth-service";

export const currentUserKey = ["current-user"] as const;

export function useCurrentUser() {
  return useQuery({
    queryKey: currentUserKey,
    queryFn: getCurrentUser,
  });
}
