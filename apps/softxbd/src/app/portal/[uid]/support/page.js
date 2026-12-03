import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireClient, bn, bnDate } from "@/lib/portal";
import { TicketStatus, Panel, Empty, PageTitle } from "@/components/Portal/ui";
import { TicketForm } from "@/components/Portal/forms";

export default async function Support({ params }) {
  const { uid } = await params;
  const user = await requireClient(uid);
  const [tickets, orders] = await Promise.all([
    prisma.ticket.findMany({ where: { userId: user.id }, orderBy: { lastMessageAt: "desc" } }),
    prisma.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, select: { id: true, number: true, title: true } }),
  ]);
  const base = `/portal/${user.id}`;
  return (
    <>
      <PageTitle title="সাপোর্ট" subtitle="টিকিট খুলুন, আমাদের টিম এখানেই উত্তর দেবে। জরুরি হলে নিচের কোণের লাইভ চ্যাটে লিখুন।" />
      <Panel title="আপনার টিকিট">
        {tickets.length === 0 ? (
          <Empty>এখনো কোনো টিকিট নেই।</Empty>
        ) : (
          <ul className="divide-y divide-line">
            {tickets.map((t) => (
              <li key={t.id}>
                <Link href={`${base}/support/${t.id}`} className="flex flex-wrap items-center gap-3 px-5 py-4 hover:bg-mist">
                  <div className="min-w-0 flex-1">
                    <p className="text-[16px] font-medium text-ink truncate">{t.subject}</p>
                    <p className="text-[13.5px] text-muted">#{bn(t.number)} · শেষ মেসেজ {bnDate(t.lastMessageAt)}</p>
                  </div>
                  <TicketStatus status={t.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <section id="new" className="mt-6 scroll-mt-32 rounded-[6px] border border-line bg-surface">
        <h2 className="px-5 pt-5 text-[17px] font-semibold text-ink">নতুন টিকিট</h2>
        <TicketForm uid={user.id} orders={orders} />
      </section>
    </>
  );
}
