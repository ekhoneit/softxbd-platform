import Link from "next/link";
import { prisma } from "@/lib/db";
import { PageHeader, Card, Badge } from "@/components/ui";
import { TICKET_STATUS } from "@/components/AgentTicketThread";

export const metadata = { title: "Tickets" };
export const dynamic = "force-dynamic";

const ago = (d) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function Page({ searchParams }) {
  const { status = "open" } = await searchParams;
  const where = status === "all" ? {} : { status };
  const [tickets, counts] = await Promise.all([
    prisma.ticket.findMany({ where, orderBy: [{ priority: "asc" }, { lastMessageAt: "desc" }], take: 300, include: { user: { select: { name: true, company: true } } } }),
    prisma.ticket.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const count = Object.fromEntries(counts.map((c) => [c.status, c._count._all]));
  const tabs = [["open", "Waiting for us"], ["answered", "Answered"], ["closed", "Closed"], ["all", "All"]];
  return (
    <>
      <PageHeader eyebrow="Clients" title="Support tickets" description="Questions from the client portal. Reply here; the client sees it in their portal." />
      <div className="flex flex-wrap gap-1.5 mb-4">
        {tabs.map(([k, label]) => (
          <Link key={k} href={`/tickets?status=${k}`} className={`h-9 px-3 inline-flex items-center rounded-md border text-[13px] font-medium ${status === k ? "border-brand bg-brand-soft text-brand" : "border-line bg-surface text-muted hover:text-ink"}`}>
            {label}<span className="ml-1.5 font-mono text-[12px]">{k === "all" ? Object.values(count).reduce((a, b) => a + b, 0) : count[k] || 0}</span>
          </Link>
        ))}
      </div>
      <Card className="divide-y divide-line">
        {tickets.length === 0 && <p className="px-4 py-10 text-center text-[14px] text-muted">No tickets here.</p>}
        {tickets.map((t) => (
          <Link key={t.id} href={`/tickets/${t.id}`} className="flex flex-wrap items-center gap-3 px-4 py-3.5 hover:bg-surface-2">
            <span className="font-mono text-[12px] text-muted w-12">#{t.number}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14.5px] font-medium text-ink">{t.subject}</p>
              <p className="text-[12.5px] text-muted">{t.user?.name}{t.user?.company ? ` · ${t.user.company}` : ""} · {ago(t.lastMessageAt)}</p>
            </div>
            {t.priority === "high" && <Badge tone="danger">Urgent</Badge>}
            <Badge tone={TICKET_STATUS[t.status]?.tone}>{TICKET_STATUS[t.status]?.label}</Badge>
          </Link>
        ))}
      </Card>
    </>
  );
}
