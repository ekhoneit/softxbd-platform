import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

// A client account signed in on the admin domain: sign it out here and explain on the login page.
export async function GET(request) {
  const res = NextResponse.redirect(new URL("/login?error=not-staff", request.url));
  try {
    const out = await auth.api.signOut({ headers: request.headers, asResponse: true });
    for (const c of out.headers.getSetCookie?.() || []) res.headers.append("set-cookie", c);
  } catch {}
  return res;
}
