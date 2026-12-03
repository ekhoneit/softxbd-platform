import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import AgentTicketThread from "@/components/AgentTicketThread";

export const dynamic = "force-dynamic";

export default async function Page({ params }) {
  const { id } = await params;
  const ticket = await prisma.ticket.findUnique({ where: { id }, include: { user: { select: { id: true, name: true, company: true } } } });
  if (!ticket) notFound();
  const messages = await prisma.ticketMessage.findMany({ where: { ticketId: id }, orderBy: { id: "asc" } });
  return (
    <>
      <Link href="/tickets" className="inline-flex items-center gap-1.5 mb-3 text-[13px] text-muted hover:text-ink"><ArrowLeft size={14} /> All tickets</Link>
      <PageHeader eyebrow={`Ticket #${ticket.number}`} title={ticket.subject} description={<>From <Link href={`/accounts/${ticket.user.id}`} className="text-brand hover:underline">{ticket.user.name}</Link>{ticket.user.company ? ` · ${ticket.user.company}` : ""}</>} />
      <AgentTicketThread ticket={ticket} messages={messages} />
    </>
  );
}
