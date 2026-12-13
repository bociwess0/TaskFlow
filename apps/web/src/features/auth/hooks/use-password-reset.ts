"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { authKeys } from "@/features/auth/hooks/use-auth-settings";
import {
  checkPasswordResetToken,
  requestPasswordReset,
  resetPassword,
} from "@/services/auth-service";
import type { ResetPasswordInput } from "@/types/auth";

/** Asks for a reset link; the page shows the same answer for any e-mail. */
export function useRequestPasswordReset() {
  return useMutation({ mutationFn: (email: string) => requestPasswordReset(email) });
}

/** Whether a reset link still works; a 400 means invalid, used or expired. */
export function usePasswordResetToken(token: string) {
  return useQuery({
    queryKey: [...authKeys.all, "reset-token", token],
    queryFn: () => checkPasswordResetToken(token),
    // A used token must not look valid from the cache.
    staleTime: 0,
    gcTime: 0,
  });
}

export function useResetPassword() {
  return useMutation({ mutationFn: (input: ResetPasswordInput) => resetPassword(input) });
}
