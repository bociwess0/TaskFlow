/*
 * Account rules as pure functions; the form, the mock service and the API check the same ones.
 * Each check returns an error message, or null when the rule is met.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The e-mail is filled in and looks like an e-mail. */
export function checkEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  if (normalized.length === 0) return "Email is required.";
  if (!EMAIL_PATTERN.test(normalized)) return "Enter a valid email address.";
  return null;
}

/** The new e-mail is valid and differs from the current one. */
export function checkNewEmail(email: string, currentEmail: string) {
  const error = checkEmail(email);
  if (error) return error;
  if (email.trim().toLowerCase() === currentEmail.toLowerCase())
    return "This is already your email.";
  return null;
}
