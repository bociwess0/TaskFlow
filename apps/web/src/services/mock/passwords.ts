/*
 * Mock passwords by user id. Every mock user starts with the demo password; the API stores only
 * a hash (bcrypt or argon2) and compares against it.
 */

export const DEMO_PASSWORD = "taskflow123";

const passwords = new Map<string, string>();

export function isPasswordCorrect(userId: string, password: string): boolean {
  return (passwords.get(userId) ?? DEMO_PASSWORD) === password;
}

export function setPassword(userId: string, password: string): void {
  passwords.set(userId, password);
}
