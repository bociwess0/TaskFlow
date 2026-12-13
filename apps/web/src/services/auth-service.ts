import { checkEmail } from "@/lib/account-rules";
import { getExpiry, RESET_TOKEN_TTL_MS } from "@/lib/one-time-token";
import { checkPasswordStrength } from "@/lib/password-rules";
import { checkName } from "@/lib/profile-rules";
import { ApiError } from "@/services/api-error";
import {
  createTokenValue,
  findToken,
  markTokenUsed,
  saveToken,
  type TokenLookup,
} from "@/services/mock/auth-tokens";
import { readOrganizationSettings } from "@/services/mock/organization-store";
import { DEMO_PASSWORD, isPasswordCorrect, setPassword } from "@/services/mock/passwords";
import { clearSession, readSessionUserId, writeSession } from "@/services/mock/session";
import {
  addStoredUser,
  saveStoredUser,
  createUserId,
  findStoredUser,
  isEmailTaken,
  listStoredUsers,
} from "@/services/mock/user-store";
import { DEFAULT_WEEKLY_CAPACITY, mockUserRecords } from "@/services/mock/users";
import { mockError, mockResponse } from "@/services/mock-response";
import type {
  AcceptInvitationInput,
  AuthSettings,
  DemoAccount,
  Invitation,
  PasswordResetRequest,
  PasswordResetTokenCheck,
  RegisterInput,
  ResetPasswordInput,
  SignInInput,
} from "@/types/auth";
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

/** Public settings for the sign-in pages (GET /auth/settings, no session required). */
export function getAuthSettings(): Promise<AuthSettings> {
  return mockResponse({ allowRegistration: readOrganizationSettings().allowRegistration });
}

/**
 * Creates an account and signs the new user in (POST /auth/register). The user is an active
 * Team Member with the default weekly capacity. Like the API: 403 when the admin hasn't allowed
 * registration, 400 when a rule is broken (name, e-mail, password), 409 for a taken e-mail.
 */
export function register({ name, email, password }: RegisterInput): Promise<User> {
  if (!readOrganizationSettings().allowRegistration) {
    return mockError(
      new ApiError(403, "Registration is disabled. Ask your administrator for an invitation."),
    );
  }
  const error = checkName(name) ?? checkEmail(email) ?? checkPasswordStrength(password);
  if (error) {
    return mockError(new ApiError(400, error));
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (isEmailTaken(normalizedEmail)) {
    return mockError(new ApiError(409, "An account with this email already exists."));
  }

  const user: User = {
    id: createUserId(),
    name: name.trim(),
    email: normalizedEmail,
    jobTitle: "",
    role: "TEAM_MEMBER",
    status: "ACTIVE",
    weeklyCapacity: DEFAULT_WEEKLY_CAPACITY,
  };
  addStoredUser(user);
  setPassword(user.id, password);
  startMockSession(user);
  return mockResponse(user);
}

/**
 * Asks for a password reset link (POST /auth/forgot-password). The answer is the same whether or
 * not the account exists; a one-time token (30 minutes) is made only for an existing active
 * account. The API e-mails the link (phase 2); the mock returns the token for a demo link.
 */
export function requestPasswordReset(email: string): Promise<PasswordResetRequest> {
  const error = checkEmail(email);
  if (error) {
    return mockError(new ApiError(400, error));
  }
  const user = findUserByEmail(email);
  if (!user || user.status !== "ACTIVE") {
    return mockResponse({ demoToken: null });
  }

  const token = createTokenValue();
  saveToken({
    token,
    kind: "reset",
    userId: user.id,
    createdBy: null,
    expiresAt: getExpiry(RESET_TOKEN_TTL_MS),
    usedAt: null,
  });
  return mockResponse({ demoToken: token });
}

const RESET_TOKEN_ERROR: Record<Exclude<TokenLookup["status"], "valid">, string> = {
  invalid: "This reset link is invalid.",
  used: "This reset link has already been used.",
  expired: "This reset link has expired.",
};

/**
 * Checks a reset link before showing the form (GET /auth/reset-password/:token) and returns the
 * account's e-mail; 400 if the link doesn't work.
 */
export function checkPasswordResetToken(token: string): Promise<PasswordResetTokenCheck> {
  const lookup = findToken("reset", token);
  if (lookup.status !== "valid") {
    return mockError(new ApiError(400, RESET_TOKEN_ERROR[lookup.status]));
  }
  const user = findStoredUser(lookup.token.userId);
  if (!user || user.status !== "ACTIVE") {
    return mockError(new ApiError(400, RESET_TOKEN_ERROR.invalid));
  }
  return mockResponse({ email: user.email });
}

/**
 * Sets a new password with a reset token (POST /auth/reset-password). Like the API: 400 for a
 * token that doesn't work or a password that breaks the rules. The token can't be used again.
 */
export function resetPassword({ token, password }: ResetPasswordInput): Promise<void> {
  const lookup = findToken("reset", token);
  if (lookup.status !== "valid") {
    return mockError(new ApiError(400, RESET_TOKEN_ERROR[lookup.status]));
  }
  const user = findStoredUser(lookup.token.userId);
  if (!user || user.status !== "ACTIVE") {
    return mockError(new ApiError(400, RESET_TOKEN_ERROR.invalid));
  }
  const error = checkPasswordStrength(password);
  if (error) {
    return mockError(new ApiError(400, error));
  }

  setPassword(user.id, password);
  markTokenUsed(token);
  return mockResponse(undefined);
}

const INVITE_TOKEN_ERROR: Record<Exclude<TokenLookup["status"], "valid">, string> = {
  invalid: "This invitation link is invalid.",
  used: "This invitation has already been accepted.",
  expired: "This invitation has expired. Ask your administrator for a new one.",
};

/** The invited user for a token that still works, or an ApiError(400). */
function findInvitedUser(token: string): { user: User; invitedBy: string } | ApiError {
  const lookup = findToken("invite", token);
  if (lookup.status !== "valid") {
    return new ApiError(400, INVITE_TOKEN_ERROR[lookup.status]);
  }
  const user = findStoredUser(lookup.token.userId);
  if (!user || user.status !== "INVITED") {
    return new ApiError(400, INVITE_TOKEN_ERROR.used);
  }
  const inviter = lookup.token.createdBy ? findStoredUser(lookup.token.createdBy) : undefined;
  return { user, invitedBy: inviter?.name ?? "Your administrator" };
}

/** An invitation for the invite page (GET /auth/invitations/:token); 400 if the link doesn't work. */
export function getInvitation(token: string): Promise<Invitation> {
  const found = findInvitedUser(token);
  if (found instanceof ApiError) {
    return mockError(found);
  }
  const { user, invitedBy } = found;
  return mockResponse({ email: user.email, name: user.name, role: user.role, invitedBy });
}

/**
 * Accepts an invitation (POST /auth/invitations/:token/accept): the user becomes active with the
 * chosen name and password, the token can't be used again, and the user is signed in. Like the
 * API: 400 for a link that doesn't work or a broken rule (name, password).
 */
export function acceptInvitation({ token, name, password }: AcceptInvitationInput): Promise<User> {
  const found = findInvitedUser(token);
  if (found instanceof ApiError) {
    return mockError(found);
  }
  const error = checkName(name) ?? checkPasswordStrength(password);
  if (error) {
    return mockError(new ApiError(400, error));
  }

  const user: User = { ...found.user, name: name.trim(), status: "ACTIVE" };
  saveStoredUser(user);
  setPassword(user.id, password);
  markTokenUsed(token);
  startMockSession(user);
  return mockResponse(user);
}
