"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authKeys } from "@/features/auth/hooks/use-auth-settings";
import { acceptInvitation, getInvitation } from "@/services/auth-service";
import type { AcceptInvitationInput } from "@/types/auth";

/** The invitation behind a link; a 400 means invalid, accepted or expired. */
export function useInvitation(token: string) {
  return useQuery({
    queryKey: [...authKeys.all, "invitation", token],
    queryFn: () => getInvitation(token),
    // An accepted invitation must not look valid from the cache.
    staleTime: 0,
    gcTime: 0,
  });
}

/** Accepts the invitation; the new member is signed in, so cached data of anyone else goes. */
export function useAcceptInvitation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AcceptInvitationInput) => acceptInvitation(input),
    onSuccess: () => {
      queryClient.clear();
      toast.success("Welcome to TaskFlow");
    },
  });
}
