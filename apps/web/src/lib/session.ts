/*
 * The mock session: a cookie with the signed-in user's id. proxy.ts only checks that it exists;
 * the real flow (spec) is a short-lived access token with a refresh token in an httpOnly cookie,
 * and the backend always does the real check.
 */

export const SESSION_COOKIE = "taskflow_session";
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

/** Public pages; everything else needs a session. */
export const AUTH_ROUTES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/invite",
];

/** Pages a signed-in user doesn't need, so they go to the dashboard instead. */
export const GUEST_ONLY_ROUTES = ["/login", "/register", "/forgot-password"];

export const DEFAULT_SIGNED_IN_PATH = "/dashboard";

export function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

/**
 * Where to go after signing in: ?next= when it is a path of this app ("/projects"), otherwise
 * the dashboard. "//evil.com" and "https://..." would leave the app, so they are ignored.
 */
export function getSafeNextPath(next: string | null): string {
  if (next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")) {
    return next;
  }
  return DEFAULT_SIGNED_IN_PATH;
}
