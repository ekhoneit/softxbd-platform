import AdminShell from "@/components/AdminShell";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";

export default async function AdminLayout({ children }) {
  const user = await requireUser();
  const [newLeads, newOrders, openTickets] = await Promise.all([
    prisma.lead.count({ where: { status: "new" } }).catch(() => 0),
    prisma.order.count({ where: { status: "pending" } }).catch(() => 0),
    prisma.ticket.count({ where: { status: "open" } }).catch(() => 0),
  ]);
  return (
    <AdminShell user={{ name: user.name, email: user.email, role: user.role }} counts={{ newLeads, newOrders, openTickets }}>
      {children}
    </AdminShell>
  );
}
