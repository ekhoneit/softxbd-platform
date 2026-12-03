import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireClient, taka, bn, bnDate } from "@/lib/portal";
import { OrderStatus, Panel, Empty, PageTitle } from "@/components/Portal/ui";
import { OrderForm } from "@/components/Portal/forms";

export default async function Orders({ params, searchParams }) {
  const { uid } = await params;
  const { plan } = await searchParams;
  const user = await requireClient(uid);
  const [orders, plans] = await Promise.all([
    prisma.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
    prisma.plan.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, name: true, price: true, period: true } }),
  ]);
  const base = `/portal/${user.id}`;
  return (
    <>
      <PageTitle title="অর্ডার" subtitle="কী অর্ডার করেছেন, কবে, কত টাকা আর কাজ কোথায় আছে।" />
      <Panel title="সব অর্ডার">
        {orders.length === 0 ? (
          <Empty>এখনো কোনো অর্ডার নেই। নিচে থেকে প্রথম অর্ডার দিন।</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-[15px]">
              <thead>
                <tr className="text-left text-[13.5px] text-muted border-b border-line">
                  <th className="px-5 py-3 font-medium">অর্ডার</th>
                  <th className="px-5 py-3 font-medium">তারিখ</th>
                  <th className="px-5 py-3 font-medium text-right">দাম</th>
                  <th className="px-5 py-3 font-medium text-right">বাকি</th>
                  <th className="px-5 py-3 font-medium">স্ট্যাটাস</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-mist">
                    <td className="px-5 py-3.5">
                      <Link href={`${base}/orders/${o.id}`} className="font-medium text-ink hover:text-brand">{o.title}</Link>
                      <p className="text-[13px] text-muted">#{bn(o.number)}</p>
                    </td>
                    <td className="px-5 py-3.5 text-muted whitespace-nowrap">{bnDate(o.createdAt)}</td>
                    <td className="px-5 py-3.5 text-right font-semibold text-ink whitespace-nowrap">{taka(o.amount)}</td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">{o.status === "cancelled" ? "—" : taka(Math.max(0, o.amount - o.paid))}</td>
                    <td className="px-5 py-3.5"><OrderStatus status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <section id="new" className="mt-6 scroll-mt-32 rounded-[6px] border border-line bg-surface p-5">
        <h2 className="text-[17px] font-semibold text-ink">নতুন অর্ডার</h2>
        <p className="mt-1 mb-5 text-[15px] text-muted">প্ল্যান বেছে নিন। অর্ডার পেলেই আমরা ফোন করে বিস্তারিত ঠিক করব।</p>
        <OrderForm plans={plans} defaultPlan={plan} uid={user.id} />
      </section>
    </>
  );
}
