"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { signIn } from "@/services/auth-service";
import type { SignInInput } from "@/types/auth";

/**
 * Signs in. The query cache is cleared first, so no data of a previous user stays on screen.
 * Errors are shown in the form, so there is no toast.
 */
export function useSignIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SignInInput) => signIn(input),
    onSuccess: () => {
      queryClient.clear();
    },
  });
}
