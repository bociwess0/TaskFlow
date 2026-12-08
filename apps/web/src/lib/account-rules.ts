/*
 * Account rules as pure functions; the form, the mock service and the API check the same ones.
 * Each check returns an error message, or null when the rule is met.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The new e-mail is filled in, looks like an e-mail and differs from the current one. */
export function checkNewEmail(email: string, currentEmail: string) {
  const normalized = email.trim().toLowerCase();
  if (normalized.length === 0) return "Email is required.";
  if (!EMAIL_PATTERN.test(normalized)) return "Enter a valid email address.";
  if (normalized === currentEmail.toLowerCase()) return "This is already your email.";
  return null;
}
