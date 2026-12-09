import {
  getExpiry,
  getTokenStatus,
  INVITE_TOKEN_TTL_MS,
  type OneTimeToken,
  type TokenStatus,
} from "@/lib/one-time-token";
import { mockUserRecords } from "@/services/mock/users";

/*
 * One-time tokens of the mock backend. The API stores only a hash of each token (like refresh
 * tokens) and sends the token itself by e-mail.
 */

export type TokenKind = "reset" | "invite";

export interface StoredToken extends OneTimeToken {
  token: string;
  kind: TokenKind;
  userId: string;
  /** Who sent an invitation; null for password reset. */
  createdBy: string | null;
}

/** Fixed demo invitation for Milan (already INVITED): /invite?token=demo-invite-milan. */
export const DEMO_INVITE_TOKEN = "demo-invite-milan";

let tokens: StoredToken[] = [
  {
    token: DEMO_INVITE_TOKEN,
    kind: "invite",
    userId: mockUserRecords.milan.id,
    createdBy: mockUserRecords.bogdan.id,
    expiresAt: getExpiry(INVITE_TOKEN_TTL_MS),
    usedAt: null,
  },
];

export function saveToken(token: StoredToken): void {
  // A new token of the same kind replaces older unused ones for the user.
  tokens = [
    ...tokens.filter(
      (item) => !(item.kind === token.kind && item.userId === token.userId && !item.usedAt),
    ),
    token,
  ];
}

export function createTokenValue(): string {
  return crypto.randomUUID();
}

export type TokenLookup =
  { status: "valid"; token: StoredToken } | { status: Exclude<TokenStatus, "valid"> | "invalid" };

/** The token of the kind, if it exists and still works. */
export function findToken(kind: TokenKind, value: string): TokenLookup {
  const token = tokens.find((item) => item.kind === kind && item.token === value);
  if (!token) return { status: "invalid" };
  const status = getTokenStatus(token);
  return status === "valid" ? { status, token } : { status };
}

/** Marks the token as used, so it can't be used again. */
export function markTokenUsed(value: string): void {
  const usedAt = new Date().toISOString();
  tokens = tokens.map((item) => (item.token === value ? { ...item, usedAt } : item));
}
