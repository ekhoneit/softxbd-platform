import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

// Only staff may use the admin panel. Clients share the user table (portal on ekhoneit.com).
export const STAFF_ROLES = ["admin", "editor"];
export const isStaff = (user) => Boolean(user && STAFF_ROLES.includes(user.role));

/** For pages: the signed-in staff member, or a redirect to /login. */
export async function requireUser() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  if (!isStaff(session.user)) redirect("/api/not-staff");
  return session.user;
}

/** For route handlers: { user } or { response } with 401. */
export async function requireApiUser(request, { adminOnly = false } = {}) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return { response: Response.json({ success: false, message: "Please sign in" }, { status: 401 }) };
  }
  if (!isStaff(session.user)) {
    return { response: Response.json({ success: false, message: "This account cannot use the admin panel" }, { status: 403 }) };
  }
  if (adminOnly && session.user.role !== "admin") {
    return { response: Response.json({ success: false, message: "Only admins can do this" }, { status: 403 }) };
  }
  return { user: session.user };
}
