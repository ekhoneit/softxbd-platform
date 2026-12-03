import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { PageHeader } from "@/components/ui";
import TeamManager from "@/components/TeamManager";

export const metadata = { title: "Team" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const me = await requireUser();
  const users = await prisma.user.findMany({
    where: { role: { in: ["admin", "editor"] } },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, role: true, createdAt: true, sessions: { select: { updatedAt: true }, orderBy: { updatedAt: "desc" }, take: 1 } },
  });
  const rows = users.map(({ sessions, ...u }) => ({ ...u, lastActive: sessions[0]?.updatedAt || null }));
  return (
    <>
      <PageHeader eyebrow="Account" title="Team" description="People who can sign in to this admin panel. Accounts work right away, with no email verification." />
      <TeamManager initial={rows} me={{ id: me.id, role: me.role }} />
    </>
  );
}
