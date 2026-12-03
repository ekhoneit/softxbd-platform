import { NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Optimistic check only (no database call): pages still verify the session on the server.
export function proxy(request) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(getSessionCookie(request));
  // /login is always reachable: a stale cookie must not bounce between /login and /
  if (pathname === "/login") return NextResponse.next();
  if (!hasSession) {
    const url = new URL("/login", request.url);
    if (pathname !== "/") url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // everything except the API, Next internals and static files
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|softx-.*\\.png|.*\\.svg).*)"],
};
