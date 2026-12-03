import Link from "next/link";
import { Package, Wallet, CircleAlert, LifeBuoy, ArrowRight, Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireClient, taka, bn, bnDate } from "@/lib/portal";
import { OrderStatus, TicketStatus, Panel, Empty, PageTitle } from "@/components/Portal/ui";

export default async function Dashboard({ params }) {
  const { uid } = await params;
  const user = await requireClient(uid);
  const [orders, tickets] = await Promise.all([
    prisma.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
    prisma.ticket.findMany({ where: { userId: user.id }, orderBy: { lastMessageAt: "desc" }, take: 5 }),
  ]);
  const live = orders.filter((o) => o.status !== "cancelled");
  const total = live.reduce((s, o) => s + o.amount, 0);
  const paid = live.reduce((s, o) => s + o.paid, 0);
  const stats = [
    { label: "মোট অর্ডার", value: bn(orders.length), icon: Package },
    { label: "মোট দাম", value: taka(total), icon: Wallet },
    { label: "পরিশোধ করেছেন", value: taka(paid), icon: Wallet },
    { label: "বাকি", value: taka(Math.max(0, total - paid)), icon: CircleAlert, warn: total - paid > 0 },
  ];
  const base = `/portal/${user.id}`;

  return (
    <>
      <PageTitle
        title={`স্বাগতম, ${user.name.split(" ")[0]}`}
        subtitle="আপনার অর্ডার, পেমেন্ট আর সাপোর্টের সব খবর।"
        action={
          <Link href={`${base}/orders#new`} className="inline-flex items-center gap-2 h-11 px-5 rounded-[4px] bg-brand hover:bg-brand-dark text-white text-[15px] font-medium">
            <Plus size={17} /> নতুন অর্ডার
          </Link>
        }
      />
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className={`rounded-[6px] border bg-surface p-5 ${s.warn ? "border-amber-500/40" : "border-line"}`}>
              <div className="flex items-center justify-between">
                <p className="text-[14px] text-muted">{s.label}</p>
                <Icon size={17} className={s.warn ? "text-amber-500" : "text-muted"} />
              </div>
              <p className="mt-2 text-[24px] sm:text-[28px] font-semibold text-ink">{s.value}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.6fr_1fr] items-start">
        <Panel title="সাম্প্রতিক অর্ডার" action={<Link href={`${base}/orders`} className="text-[14px] text-brand hover:underline">সব অর্ডার</Link>}>
          {orders.length === 0 ? (
            <Empty>এখনো কোনো অর্ডার নেই। <Link href={`${base}/orders#new`} className="text-brand hover:underline">প্রথম অর্ডার দিন</Link></Empty>
          ) : (
            <ul className="divide-y divide-line">
              {orders.slice(0, 5).map((o) => (
                <li key={o.id}>
                  <Link href={`${base}/orders/${o.id}`} className="flex flex-wrap items-center gap-3 px-5 py-4 hover:bg-mist">
                    <div className="min-w-0 flex-1">
                      <p className="text-[16px] font-medium text-ink truncate">{o.title}</p>
                      <p className="text-[13.5px] text-muted">#{bn(o.number)} · {bnDate(o.createdAt)}</p>
                    </div>
                    <span className="text-[16px] font-semibold text-ink">{taka(o.amount)}</span>
                    <OrderStatus status={o.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="সাপোর্ট" action={<Link href={`${base}/support`} className="text-[14px] text-brand hover:underline">সব টিকিট</Link>}>
          {tickets.length === 0 ? (
            <div className="p-5">
              <p className="text-[15px] text-muted">কোনো প্রশ্ন বা সমস্যা থাকলে টিকিট খুলুন, অথবা নিচের কোণের চ্যাট বাটনে লিখুন।</p>
              <Link href={`${base}/support#new`} className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-medium text-brand hover:underline">
                <LifeBuoy size={16} /> টিকিট খুলুন <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {tickets.map((t) => (
                <li key={t.id}>
                  <Link href={`${base}/support/${t.id}`} className="block px-5 py-3.5 hover:bg-mist">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[15px] font-medium text-ink line-clamp-1">{t.subject}</p>
                      <TicketStatus status={t.status} />
                    </div>
                    <p className="text-[13px] text-muted">#{bn(t.number)} · {bnDate(t.lastMessageAt)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
