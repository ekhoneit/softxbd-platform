import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone, Mail, Building2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { PageHeader, Card, Badge } from "@/components/ui";
import OrdersBoard from "@/components/OrdersBoard";
import { TICKET_STATUS } from "@/components/AgentTicketThread";

export const dynamic = "force-dynamic";

const taka = (n) => `৳${Number(n || 0).toLocaleString("en-IN")}`;

export default async function Page({ params }) {
  const me = await requireUser();
  const { id } = await params;
  const client = await prisma.user.findFirst({ where: { id, role: "client" }, select: { id: true, name: true, email: true, phone: true, company: true, createdAt: true } });
  if (!client) notFound();
  const [orders, tickets] = await Promise.all([
    prisma.order.findMany({ where: { userId: id }, orderBy: { createdAt: "desc" } }),
    prisma.ticket.findMany({ where: { userId: id }, orderBy: { lastMessageAt: "desc" } }),
  ]);
  const live = orders.filter((o) => o.status !== "cancelled");
  const total = live.reduce((s, o) => s + o.amount, 0);
  const paid = live.reduce((s, o) => s + o.paid, 0);
  return (
    <>
      <Link href="/accounts" className="inline-flex items-center gap-1.5 mb-3 text-[13px] text-muted hover:text-ink"><ArrowLeft size={14} /> All clients</Link>
      <PageHeader eyebrow="Client" title={client.name} description={`Joined ${new Date(client.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 mb-5">
        <Card className="p-4 space-y-1.5 text-[14px]">
          {client.phone && <a href={`tel:${client.phone}`} className="flex items-center gap-2 text-ink hover:text-brand"><Phone size={14} /> {client.phone}</a>}
          <a href={`mailto:${client.email}`} className="flex items-center gap-2 text-ink hover:text-brand truncate"><Mail size={14} /> {client.email}</a>
          {client.company && <p className="flex items-center gap-2 text-muted"><Building2 size={14} /> {client.company}</p>}
        </Card>
        {[["Total ordered", taka(total)], ["Paid", taka(paid)], ["Due", taka(Math.max(0, total - paid))]].map(([k, v]) => (
          <Card key={k} className="p-4"><p className="text-[13px] text-muted">{k}</p><p className="mt-1 font-mono text-[24px] text-ink">{v}</p></Card>
        ))}
      </div>
      <h2 className="text-[17px] font-semibold text-ink mb-3">Orders</h2>
      <OrdersBoard initial={orders.map((o) => ({ ...o, user: client }))} fixedClient={client} isAdmin={me.role === "admin"} />
      <h2 className="text-[17px] font-semibold text-ink mt-8 mb-3">Support tickets</h2>
      <Card className="divide-y divide-line">
        {tickets.length === 0 && <p className="px-4 py-6 text-[14px] text-muted">No tickets.</p>}
        {tickets.map((t) => (
          <Link key={t.id} href={`/tickets/${t.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-surface-2">
            <span className="font-mono text-[12px] text-muted">#{t.number}</span>
            <span className="flex-1 truncate text-[14px] text-ink">{t.subject}</span>
            <Badge tone={TICKET_STATUS[t.status]?.tone}>{TICKET_STATUS[t.status]?.label}</Badge>
          </Link>
        ))}
      </Card>
    </>
  );
}
