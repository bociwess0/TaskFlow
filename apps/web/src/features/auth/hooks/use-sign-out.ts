"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { signOut } from "@/services/auth-service";

/** Signs out, clears every cached query (data of this user) and goes to sign in. */
export function useSignOut() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      queryClient.clear();
      router.replace("/login");
    },
    onError: (error) => {
      toast.error("Could not sign out.", { description: error.message });
    },
  });
}
