import { prisma } from "@/lib/db";
import { requireClientApi } from "@/lib/portal";

async function ownTicket(request, params) {
  const { user, response } = await requireClientApi(request);
  if (response) return { response };
  const { id } = await params;
  const ticket = await prisma.ticket.findFirst({ where: { id, userId: user.id } });
  if (!ticket) return { response: Response.json({ message: "টিকিট পাওয়া যায়নি" }, { status: 404 }) };
  return { user, ticket };
}

// Messages (the page polls this for replies)
export async function GET(request, { params }) {
  const { ticket, response } = await ownTicket(request, params);
  if (response) return response;
  const messages = await prisma.ticketMessage.findMany({ where: { ticketId: ticket.id }, orderBy: { id: "asc" } });
  return Response.json({ data: { ticket, messages } });
}

// Reply, or close / reopen
export async function POST(request, { params }) {
  const { user, ticket, response } = await ownTicket(request, params);
  if (response) return response;
  const body = await request.json().catch(() => ({}));
  if (body.action === "close" || body.action === "reopen") {
    const t = await prisma.ticket.update({ where: { id: ticket.id }, data: { status: body.action === "close" ? "closed" : "open" } });
    return Response.json({ data: t });
  }
  const text = String(body.message || "").trim().slice(0, 5000);
  if (!text) return Response.json({ message: "মেসেজ লিখুন" }, { status: 400 });
  const [msg] = await prisma.$transaction([
    prisma.ticketMessage.create({ data: { ticketId: ticket.id, authorId: user.id, authorName: user.name, body: text } }),
    prisma.ticket.update({ where: { id: ticket.id }, data: { status: "open", lastMessageAt: new Date() } }),
  ]);
  return Response.json({ data: msg }, { status: 201 });
}
