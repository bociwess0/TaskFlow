import type { Role } from "@/types/user";

/** Body of POST /auth/login. */
export interface SignInInput {
  email: string;
  password: string;
}

/** A demo account the login page offers while the app runs on mock data. */
export interface DemoAccount {
  name: string;
  email: string;
  role: Role;
  password: string;
}

/** Public settings the sign-in pages need (GET /auth/settings, no session required). */
export interface AuthSettings {
  allowRegistration: boolean;
}

/** Body of POST /auth/register. */
export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

/** Result of POST /auth/forgot-password; the same whether or not the account exists. */
export interface PasswordResetRequest {
  /**
   * Mock only, until e-mail exists: the reset token, so the page can show a demo link. Null when
   * no token was made (unknown or inactive account). The API never returns it.
   */
  demoToken: string | null;
}

/** A reset link that still works (GET /auth/reset-password/:token): whose password it resets. */
export interface PasswordResetTokenCheck {
  email: string;
}

/** Body of POST /auth/reset-password. */
export interface ResetPasswordInput {
  token: string;
  password: string;
}

/** An invitation as the invite page shows it (GET /auth/invitations/:token). */
export interface Invitation {
  email: string;
  name: string;
  role: Role;
  /** Name of the admin who sent it. */
  invitedBy: string;
}

/** Body of POST /auth/invitations/:token/accept. */
export interface AcceptInvitationInput {
  token: string;
  name: string;
  password: string;
}
