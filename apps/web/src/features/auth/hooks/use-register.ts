"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { register } from "@/services/auth-service";
import type { RegisterInput } from "@/types/auth";

/** Creates an account; the new user is signed in, so cached data of anyone else is cleared. */
export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RegisterInput) => register(input),
    onSuccess: () => {
      queryClient.clear();
      toast.success("Welcome to TaskFlow");
    },
  });
}
