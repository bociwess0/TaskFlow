/*
 * One-time tokens (password reset, invitation) as pure rules; the mock service and the API
 * check the same ones.
 */

export const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;
export const INVITE_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type TokenStatus = "valid" | "used" | "expired";

export interface OneTimeToken {
  /** ISO date-time after which the token no longer works. */
  expiresAt: string;
  /** ISO date-time the token was used; null while unused. */
  usedAt: string | null;
}

/** A token works once and only until it expires. */
export function getTokenStatus(token: OneTimeToken, now: Date = new Date()): TokenStatus {
  if (token.usedAt) return "used";
  if (new Date(token.expiresAt).getTime() <= now.getTime()) return "expired";
  return "valid";
}

export function getExpiry(ttlMs: number, now: Date = new Date()): string {
  return new Date(now.getTime() + ttlMs).toISOString();
}
