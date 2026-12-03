import { prisma } from "@/lib/db";
import { requireClientApi } from "@/lib/portal";

export async function POST(request) {
  const { user, response } = await requireClientApi(request);
  if (response) return response;
  const body = await request.json().catch(() => ({}));
  const subject = String(body.subject || "").trim().slice(0, 160);
  const message = String(body.message || "").trim().slice(0, 5000);
  if (!subject || !message) return Response.json({ message: "বিষয় আর বিস্তারিত লিখুন" }, { status: 400 });
  let orderId = null;
  if (body.orderId) {
    const own = await prisma.order.findFirst({ where: { id: String(body.orderId), userId: user.id }, select: { id: true } });
    orderId = own?.id || null;
  }
  const open = await prisma.ticket.count({ where: { userId: user.id, status: { not: "closed" } } });
  if (open >= 10) return Response.json({ message: "অনেকগুলো টিকিট খোলা আছে। আগেরগুলোর উত্তর দেখুন।" }, { status: 429 });
  const ticket = await prisma.ticket.create({
    data: {
      userId: user.id,
      subject,
      orderId,
      priority: body.priority === "high" ? "high" : "normal",
      messages: { create: { authorId: user.id, authorName: user.name, body: message } },
    },
  });
  return Response.json({ data: ticket }, { status: 201 });
}
