import { redirect } from "next/navigation";
import { getClientSession } from "@/lib/portal";

export const dynamic = "force-dynamic";

export default async function PortalHome() {
  const session = await getClientSession();
  redirect(session?.user ? `/portal/${session.user.id}` : "/portal/login");
}
