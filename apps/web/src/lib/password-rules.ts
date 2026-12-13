/*
 * Password rules as pure functions; the form, the mock service and the API check the same ones.
 * Each check returns an error message, or null when the rule is met.
 */

export const PASSWORD_MIN_LENGTH = 8;

/** At least 8 characters with a letter and a digit (sign-up, reset, invitation, change). */
export function checkPasswordStrength(password: string) {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
  }
  if (!/\p{L}/u.test(password) || !/\d/.test(password)) {
    return "Password must contain at least one letter and one number.";
  }
  return null;
}

/** A strong password that is not the same as the current one. */
export function checkNewPassword(newPassword: string, currentPassword: string) {
  const error = checkPasswordStrength(newPassword);
  if (error) return error;
  if (newPassword === currentPassword) {
    return "The new password must be different from the current one.";
  }
  return null;
}

/** The confirmation repeats the new password exactly. */
export function checkPasswordConfirmation(newPassword: string, confirmation: string) {
  return newPassword === confirmation ? null : "Passwords don't match.";
}
