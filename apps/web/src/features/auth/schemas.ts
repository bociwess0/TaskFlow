import { z } from "zod";
import { checkEmail } from "@/lib/account-rules";
import { fromRule } from "@/lib/form-rules";

export const signInSchema = z.object({
  email: z.string().superRefine(fromRule(checkEmail)),
  // No strength rules here: the password is only compared, and older passwords may differ.
  password: z.string().min(1, "Enter your password."),
});

export type SignInFormValues = z.infer<typeof signInSchema>;

export const SIGN_IN_DEFAULTS: SignInFormValues = { email: "", password: "" };
