import type { z } from "zod";

/**
 * Turns a rule from lib (a check that returns a message or null) into a Zod refinement, so a
 * form and the service it calls check the same rule.
 */
export function fromRule(check: (value: string) => string | null) {
  return (value: string, context: z.RefinementCtx) => {
    const message = check(value);
    if (message) context.addIssue({ code: "custom", message });
  };
}
