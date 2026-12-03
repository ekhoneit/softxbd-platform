import { redirect } from "next/navigation";
import { getClientSession } from "@/lib/portal";

export const dynamic = "force-dynamic";

// Pricing buttons land here: signed-in clients go to the order form, others sign up first
export default async function OrderEntry({ searchParams }) {
  const { plan } = await searchParams;
  const q = plan ? `?plan=${encodeURIComponent(plan)}` : "";
  const session = await getClientSession();
  redirect(session?.user ? `/portal/${session.user.id}/orders${q}` : `/portal/signup${q}`);
}
