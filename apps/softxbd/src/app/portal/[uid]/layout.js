import PortalShell from "@/components/Portal/PortalShell";
import { requireClient } from "@/lib/portal";

export const metadata = { title: "ক্লায়েন্ট পোর্টাল | EkhoneIT", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PortalLayout({ children, params }) {
  const { uid } = await params;
  const user = await requireClient(uid);
  return <PortalShell user={{ id: user.id, name: user.name }}>{children}</PortalShell>;
}
