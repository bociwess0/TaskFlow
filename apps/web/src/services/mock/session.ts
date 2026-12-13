import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/session";

/*
 * Mock session cookie, written by the browser. The real API sets an httpOnly cookie itself, so
 * the frontend never reads or writes it.
 */

export function readSessionUserId(): string | null {
  if (typeof document === "undefined") return null;
  const cookie = document.cookie.split("; ").find((item) => item.startsWith(`${SESSION_COOKIE}=`));
  return cookie ? decodeURIComponent(cookie.slice(SESSION_COOKIE.length + 1)) || null : null;
}

export function writeSession(userId: string): void {
  document.cookie = `${SESSION_COOKIE}=${encodeURIComponent(userId)}; path=/; max-age=${SESSION_MAX_AGE_SECONDS}; SameSite=Lax`;
}

export function clearSession(): void {
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}
