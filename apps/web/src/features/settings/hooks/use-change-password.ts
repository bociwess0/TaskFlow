"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { changePassword } from "@/services/settings-service";
import type { ChangePasswordInput } from "@/types/settings";

/** Changes the signed-in user's password. A wrong current password is shown under its field. */
export function useChangePassword() {
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => changePassword(input),
    onSuccess: () => {
      toast.success("Password changed");
    },
  });
}
