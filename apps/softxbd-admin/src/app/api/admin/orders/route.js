import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/session";

const int = (v) => Math.max(0, Math.round(Number(v) || 0));
const ORDER_STATUSES = ["pending", "confirmed", "in_progress", "delivered", "cancelled"];

// Staff create an order for a client
export async function POST(request) {
  const { response } = await requireApiUser(request);
  if (response) return response;
  const body = await request.json().catch(() => ({}));
  const client = await prisma.user.findFirst({ where: { id: String(body.userId || ""), role: "client" }, select: { id: true } });
  if (!client) return Response.json({ message: "Choose a client" }, { status: 400 });
  const title = String(body.title || "").trim().slice(0, 160);
  if (!title) return Response.json({ message: "Title is required" }, { status: 400 });
  const amount = int(body.amount);
  const order = await prisma.order.create({
    data: {
      userId: client.id,
      title,
      planName: String(body.planName || "").trim() || null,
      amount,
      items: [{ name: title, qty: 1, price: amount }],
      status: ORDER_STATUSES.includes(body.status) ? body.status : "confirmed",
      adminNote: String(body.adminNote || "").trim() || null,
    },
    include: { user: { select: { id: true, name: true, email: true, phone: true, company: true } } },
  });
  return Response.json({ data: order }, { status: 201 });
}
