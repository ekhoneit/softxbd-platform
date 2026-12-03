import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/session";

const int = (v) => Math.max(0, Math.round(Number(v) || 0));
const STATUSES = ["pending", "confirmed", "in_progress", "delivered", "cancelled"];

// Update status / amount / note, or record a payment
export async function PATCH(request, { params }) {
  const { user, response } = await requireApiUser(request);
  if (response) return response;
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return Response.json({ message: "Order not found" }, { status: 404 });
  const body = await request.json().catch(() => ({}));
  const data = {};
  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) return Response.json({ message: "Unknown status" }, { status: 400 });
    data.status = body.status;
  }
  if (body.title !== undefined) data.title = String(body.title).trim().slice(0, 160) || order.title;
  if (body.adminNote !== undefined) data.adminNote = String(body.adminNote || "").trim().slice(0, 2000) || null;
  if (body.amount !== undefined) {
    data.amount = int(body.amount);
    const items = Array.isArray(order.items) ? order.items : [];
    if (items.length <= 1) data.items = [{ name: items[0]?.name || order.title, qty: 1, price: data.amount }];
  }
  if (body.payment) {
    const amount = int(body.payment.amount);
    if (!amount) return Response.json({ message: "Enter the amount received" }, { status: 400 });
    const payments = [
      ...(Array.isArray(order.payments) ? order.payments : []),
      {
        amount,
        method: String(body.payment.method || "").trim().slice(0, 40) || null,
        note: String(body.payment.note || "").trim().slice(0, 200) || null,
        date: body.payment.date ? new Date(body.payment.date).toISOString() : new Date().toISOString(),
        by: user.name,
      },
    ];
    data.payments = payments;
    data.paid = payments.reduce((s, p) => s + int(p.amount), 0);
  }
  if (body.removePayment !== undefined) {
    const payments = (Array.isArray(order.payments) ? order.payments : []).filter((_, i) => i !== Number(body.removePayment));
    data.payments = payments;
    data.paid = payments.reduce((s, p) => s + int(p.amount), 0);
  }
  const updated = await prisma.order.update({
    where: { id },
    data,
    include: { user: { select: { id: true, name: true, email: true, phone: true, company: true } } },
  });
  return Response.json({ data: updated });
}

export async function DELETE(request, { params }) {
  const { response } = await requireApiUser(request, { adminOnly: true });
  if (response) return response;
  const { id } = await params;
  await prisma.order.deleteMany({ where: { id } });
  return Response.json({ success: true });
}
