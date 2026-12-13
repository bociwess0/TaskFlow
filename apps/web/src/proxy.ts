import { type NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_SIGNED_IN_PATH,
  GUEST_ONLY_ROUTES,
  isAuthRoute,
  SESSION_COOKIE,
} from "@/lib/session";

/**
 * Optimistic route protection: only checks that a session cookie exists. Without one, app pages
 * go to /login?next=<page>; with one, sign-in and sign-up pages go to the dashboard. Whether the
 * session is valid is decided by the API on every request (a stale cookie gets 401 there).
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  if (!hasSession && !isAuthRoute(pathname)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (hasSession && GUEST_ONLY_ROUTES.includes(pathname)) {
    return NextResponse.redirect(new URL(DEFAULT_SIGNED_IN_PATH, request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Static files, images and icons are left alone.
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};
