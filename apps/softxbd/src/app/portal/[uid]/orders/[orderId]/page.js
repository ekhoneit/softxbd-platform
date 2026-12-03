import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, LifeBuoy } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireClient, taka, bn, bnDate } from "@/lib/portal";
import { OrderStatus, Panel, PageTitle } from "@/components/Portal/ui";

const STEPS = ["pending", "confirmed", "in_progress", "delivered"];
const STEP_LABEL = { pending: "অর্ডার দেওয়া", confirmed: "কনফার্ম", in_progress: "কাজ চলছে", delivered: "ডেলিভারড" };

export default async function OrderDetail({ params }) {
  const { uid, orderId } = await params;
  const user = await requireClient(uid);
  const order = await prisma.order.findFirst({ where: { id: orderId, userId: user.id } });
  if (!order) notFound();
  const items = Array.isArray(order.items) ? order.items : [];
  const payments = Array.isArray(order.payments) ? order.payments : [];
  const due = Math.max(0, order.amount - order.paid);
  const step = STEPS.indexOf(order.status);
  const base = `/portal/${user.id}`;

  return (
    <>
      <Link href={`${base}/orders`} className="inline-flex items-center gap-1.5 mb-4 text-[14px] text-muted hover:text-ink"><ArrowLeft size={15} /> সব অর্ডার</Link>
      <PageTitle title={order.title} subtitle={`অর্ডার #${bn(order.number)} · ${bnDate(order.createdAt)}`} action={<OrderStatus status={order.status} />} />

      {order.status !== "cancelled" && (
        <ol className="mb-5 grid grid-cols-4 gap-2" aria-label="অর্ডারের অগ্রগতি">
          {STEPS.map((s, i) => (
            <li key={s} className={`border-t-4 pt-2 text-[13.5px] sm:text-[14.5px] ${i <= step ? "border-brand text-ink font-medium" : "border-line text-muted"}`}>{STEP_LABEL[s]}</li>
          ))}
        </ol>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr] items-start">
        <Panel title="কী কী আছে">
          <ul className="divide-y divide-line">
            {(items.length ? items : [{ name: order.title, qty: 1, price: order.amount }]).map((it, i) => (
              <li key={i} className="flex items-center justify-between gap-3 px-5 py-3.5 text-[15px]">
                <span className="text-ink">{it.name}{it.qty > 1 ? ` × ${bn(it.qty)}` : ""}</span>
                <span className="font-medium text-ink">{taka((it.price || 0) * (it.qty || 1))}</span>
              </li>
            ))}
          </ul>
          {order.clientNote && (
            <div className="px-5 py-4 border-t border-line">
              <p className="text-[13.5px] text-muted mb-1">আপনার লেখা</p>
              <p className="text-[15px] text-ink whitespace-pre-wrap">{order.clientNote}</p>
            </div>
          )}
        </Panel>
        <Panel title="পেমেন্ট">
          <dl className="px-5 py-4 space-y-2 text-[15px]">
            <div className="flex justify-between"><dt className="text-muted">মোট দাম</dt><dd className="font-semibold text-ink">{taka(order.amount)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">পরিশোধ</dt><dd className="text-ink">{taka(order.paid)}</dd></div>
            <div className={`flex justify-between pt-2 border-t border-line ${due > 0 ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"}`}>
              <dt>বাকি</dt><dd className="font-semibold">{due > 0 ? taka(due) : "সব পরিশোধ"}</dd>
            </div>
          </dl>
          {payments.length > 0 && (
            <ul className="border-t border-line divide-y divide-line">
              {payments.map((p, i) => (
                <li key={i} className="flex items-center justify-between gap-3 px-5 py-3 text-[14px]">
                  <span className="text-muted">{p.date ? bnDate(p.date) : ""}{p.method ? ` · ${p.method}` : ""}</span>
                  <span className="font-medium text-ink">{taka(p.amount)}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="px-5 py-4 border-t border-line">
            <Link href={`${base}/support#new`} className="inline-flex items-center gap-1.5 text-[15px] text-brand hover:underline"><LifeBuoy size={16} /> এই অর্ডার নিয়ে প্রশ্ন আছে?</Link>
          </div>
        </Panel>
      </div>
    </>
  );
}
