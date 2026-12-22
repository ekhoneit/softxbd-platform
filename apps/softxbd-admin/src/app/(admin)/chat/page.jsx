import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { PageHeader } from "@/components/ui";
import ChatInbox from "@/components/ChatInbox";

export const metadata = { title: "Live chat" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const me = await requireUser();
  const [self, agents] = await Promise.all([
    prisma.user.findUnique({ where: { id: me.id }, select: { chatAvailable: true } }),
    prisma.user.findMany({ where: { role: { in: ["admin", "editor"] } }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  return (
    <>
      <PageHeader eyebrow="Clients" title="Live chat" description="Chats from the button on ekhoneit.com. They are shared automatically between agents who are online." />
      <ChatInbox me={{ id: me.id, name: me.name, role: me.role }} agents={agents} initialAvailable={self?.chatAvailable ?? true} />
    </>
  );
}
