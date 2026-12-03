import AdminShell from "@/components/AdminShell";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";

export default async function AdminLayout({ children }) {
  const user = await requireUser();
  const newLeads = await prisma.lead.count({ where: { status: "new" } }).catch(() => 0);
  return (
    <AdminShell user={{ name: user.name, email: user.email, role: user.role }} counts={{ newLeads }}>
      {children}
    </AdminShell>
  );
}
