import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireClient, bn, bnDate } from "@/lib/portal";
import { TicketStatus, PageTitle } from "@/components/Portal/ui";
import { TicketThread } from "@/components/Portal/forms";

export default async function TicketPage({ params }) {
  const { uid, ticketId } = await params;
  const user = await requireClient(uid);
  const ticket = await prisma.ticket.findFirst({ where: { id: ticketId, userId: user.id } });
  if (!ticket) notFound();
  const messages = await prisma.ticketMessage.findMany({ where: { ticketId: ticket.id }, orderBy: { id: "asc" } });
  return (
    <>
      <Link href={`/portal/${user.id}/support`} className="inline-flex items-center gap-1.5 mb-4 text-[14px] text-muted hover:text-ink"><ArrowLeft size={15} /> সব টিকিট</Link>
      <PageTitle title={ticket.subject} subtitle={`টিকিট #${bn(ticket.number)} · খোলা হয়েছে ${bnDate(ticket.createdAt)}`} action={<TicketStatus status={ticket.status} />} />
      <section className="rounded-[6px] border border-line bg-surface">
        <TicketThread ticket={ticket} messages={messages} />
      </section>
    </>
  );
}
