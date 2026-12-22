import Link from "next/link";
import { prisma } from "@/lib/db";
import { PageHeader, Card } from "@/components/ui";

export const metadata = { title: "Clients" };
export const dynamic = "force-dynamic";

const taka = (n) => `৳${Number(n || 0).toLocaleString("en-IN")}`;

export default async function Page({ searchParams }) {
  const { q = "" } = await searchParams;
  const term = String(q).trim();
  const clients = await prisma.user.findMany({
    where: {
      role: "client",
      ...(term ? { OR: ["name", "email", "phone", "company"].map((f) => ({ [f]: { contains: term, mode: "insensitive" } })) } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 300,
    select: { id: true, name: true, email: true, phone: true, company: true, createdAt: true, orders: { select: { amount: true, paid: true, status: true } }, tickets: { where: { status: "open" }, select: { id: true } } },
  });
  return (
    <>
      <PageHeader eyebrow="Clients" title="Clients" description="Everyone who has an account in the client portal (ekhoneit.com/portal). Click a client for orders, payments and tickets." />
      <form className="mb-4 flex gap-2 max-w-md">
        <input name="q" defaultValue={term} placeholder="Search name, phone, email, business" className="flex-1 h-10 px-3 rounded-md border border-line-strong bg-surface text-[14px] text-ink focus:outline-none focus:border-brand" />
        <button className="h-10 px-4 rounded-md bg-brand text-white text-[14px] font-medium cursor-pointer">Search</button>
      </form>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-[14px]">
          <thead>
            <tr className="text-left text-[12px] uppercase tracking-[0.08em] text-muted border-b border-line">
              <th className="px-4 py-3 font-medium">Client</th>
              <th className="px-4 py-3 font-medium">Contact</th>
              <th className="px-4 py-3 font-medium text-right">Orders</th>
              <th className="px-4 py-3 font-medium text-right">Total</th>
              <th className="px-4 py-3 font-medium text-right">Due</th>
              <th className="px-4 py-3 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {clients.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-muted">{term ? "No client matches." : "No clients yet. They sign up at ekhoneit.com/portal."}</td></tr>
            )}
            {clients.map((c) => {
              const live = c.orders.filter((o) => o.status !== "cancelled");
              const total = live.reduce((s, o) => s + o.amount, 0);
              const due = live.reduce((s, o) => s + Math.max(0, o.amount - o.paid), 0);
              return (
                <tr key={c.id} className="hover:bg-surface-2">
                  <td className="px-4 py-3">
                    <Link href={`/accounts/${c.id}`} className="font-medium text-ink hover:text-brand">{c.name}</Link>
                    {c.company && <p className="text-[12px] text-muted">{c.company}</p>}
                  </td>
                  <td className="px-4 py-3 text-muted"><p>{c.phone || "—"}</p><p className="text-[12px]">{c.email}</p></td>
                  <td className="px-4 py-3 text-right text-ink">{c.orders.length}{c.tickets.length > 0 && <span className="ml-2 text-[12px] text-warning">{c.tickets.length} ticket</span>}</td>
                  <td className="px-4 py-3 text-right font-medium text-ink">{taka(total)}</td>
                  <td className={`px-4 py-3 text-right ${due ? "text-warning font-medium" : "text-muted"}`}>{taka(due)}</td>
                  <td className="px-4 py-3 text-muted whitespace-nowrap">{new Date(c.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </>
  );
}
