import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/** For pages: the signed-in user, or a redirect to /login. */
export async function requireUser() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  return session.user;
}

/** For route handlers: { user } or { response } with 401. */
export async function requireApiUser(request, { adminOnly = false } = {}) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return { response: Response.json({ success: false, message: "Please sign in" }, { status: 401 }) };
  }
  if (adminOnly && session.user.role !== "admin") {
    return { response: Response.json({ success: false, message: "Only admins can do this" }, { status: 403 }) };
  }
  return { user: session.user };
}
