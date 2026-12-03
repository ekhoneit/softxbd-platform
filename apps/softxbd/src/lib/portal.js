import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export async function getClientSession() {
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch {
    return null;
  }
}

/** For portal pages: the signed-in user whose id is in the URL, else a redirect. */
export async function requireClient(uid) {
  const session = await getClientSession();
  if (!session?.user) redirect("/portal/login");
  if (uid && session.user.id !== uid) redirect(`/portal/${session.user.id}`);
  return session.user;
}

/** For portal API routes: { user } or { response }. */
export async function requireClientApi(request) {
  const session = await auth.api.getSession({ headers: request.headers }).catch(() => null);
  if (!session?.user) return { response: Response.json({ message: "লগইন করুন" }, { status: 401 }) };
  return { user: session.user };
}

export { ORDER_STATUS, TICKET_STATUS, bn, taka, bnDate } from "./portal-status";
