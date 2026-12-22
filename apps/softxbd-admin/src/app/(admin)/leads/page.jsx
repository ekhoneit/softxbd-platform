import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { PageHeader } from "@/components/ui";
import LeadsBoard from "@/components/LeadsBoard";

export const metadata = { title: "Leads" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await requireUser();
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 500 });
  return (
    <>
      <PageHeader eyebrow="Sales" title="Leads" description="Messages from the contact form on ekhoneit.com. Call or WhatsApp them, then mark the result." />
      <LeadsBoard initial={leads} isAdmin={user.role === "admin"} />
    </>
  );
}
