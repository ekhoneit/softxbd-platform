import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { PageHeader } from "@/components/ui";
import OrdersBoard from "@/components/OrdersBoard";

export const metadata = { title: "Orders" };
export const dynamic = "force-dynamic";

const userSel = { id: true, name: true, email: true, phone: true, company: true };

export default async function Page() {
  const me = await requireUser();
  const [orders, clients] = await Promise.all([
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 500, include: { user: { select: userSel } } }),
    prisma.user.findMany({ where: { role: "client" }, orderBy: { name: "asc" }, select: userSel }),
  ]);
  return (
    <>
      <PageHeader eyebrow="Clients" title="Orders" description="Orders from the client portal and the ones you add. Confirm them, record payments; the client sees every change in their portal." />
      <OrdersBoard initial={orders} clients={clients} isAdmin={me.role === "admin"} />
    </>
  );
}
