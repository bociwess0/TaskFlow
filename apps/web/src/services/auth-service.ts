import { ApiError } from "@/services/api-error";
import { DEMO_PASSWORD, isPasswordCorrect } from "@/services/mock/passwords";
import { clearSession, readSessionUserId, writeSession } from "@/services/mock/session";
import { findStoredUser, listStoredUsers } from "@/services/mock/user-store";
import { mockUserRecords } from "@/services/mock/users";
import { mockError, mockResponse } from "@/services/mock-response";
import type { DemoAccount, SignInInput } from "@/types/auth";
import type { User } from "@/types/user";

const NOT_SIGNED_IN_MESSAGE = "You are not signed in.";

/**
 * The signed-in user, from the session cookie. For other mock services that act as that user.
 * Like the API: 401 without a session, or when its user no longer exists or isn't active.
 */
export function getMockCurrentUser(): User {
  const userId = readSessionUserId();
  const user = userId ? findStoredUser(userId) : undefined;
  if (!user || user.status !== "ACTIVE") {
    throw new ApiError(401, NOT_SIGNED_IN_MESSAGE);
  }
  return user;
}

/** GET /auth/me. Rejects with 401 when nobody is signed in. */
export function getCurrentUser(): Promise<User> {
  try {
    return mockResponse(getMockCurrentUser());
  } catch (error) {
    return mockError(error instanceof Error ? error : new ApiError(401, NOT_SIGNED_IN_MESSAGE));
  }
}

function findUserByEmail(email: string): User | undefined {
  const normalized = email.trim().toLowerCase();
  return listStoredUsers().find((user) => user.email.toLowerCase() === normalized);
}

/** Starts a session for the user (the API sets the tokens instead). */
export function startMockSession(user: User): void {
  writeSession(user.id);
}

/**
 * Signs in with e-mail and password (POST /auth/login). An unknown e-mail and a wrong password
 * give the same 401, so the response doesn't tell whether an account exists. An invited user
 * has no password yet (403); a deactivated account is refused after the password check (403).
 */
export function signIn({ email, password }: SignInInput): Promise<User> {
  const user = findUserByEmail(email);
  if (user?.status === "INVITED") {
    return mockError(new ApiError(403, "Accept your invitation first."));
  }
  if (!user || !isPasswordCorrect(user.id, password)) {
    return mockError(new ApiError(401, "Invalid email or password."));
  }
  if (user.status === "DEACTIVATED") {
    return mockError(new ApiError(403, "Your account is deactivated. Contact your administrator."));
  }

  startMockSession(user);
  return mockResponse(user);
}

/** Ends the session (POST /auth/logout; the API also revokes the refresh token). */
export function signOut(): Promise<void> {
  clearSession();
  return mockResponse(undefined);
}

/** Ends the session right away, e.g. after a 401 from any service. */
export function clearMockSession(): void {
  clearSession();
}

/**
 * Accounts the login page offers while the app runs on mock data; removed with the real API
 * (phase 4).
 */
export function getDemoAccounts(): DemoAccount[] {
  const { bogdan, ivan, ana } = mockUserRecords;
  return [bogdan, ivan, ana].map((user) => ({
    name: user.name.split(" ")[0],
    email: user.email,
    role: user.role,
    password: DEMO_PASSWORD,
  }));
}
