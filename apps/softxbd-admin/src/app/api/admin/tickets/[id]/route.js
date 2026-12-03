import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/session";

export async function GET(request, { params }) {
  const { response } = await requireApiUser(request);
  if (response) return response;
  const { id } = await params;
  const ticket = await prisma.ticket.findUnique({ where: { id }, include: { user: { select: { id: true, name: true, email: true, phone: true, company: true } } } });
  if (!ticket) return Response.json({ message: "Ticket not found" }, { status: 404 });
  const messages = await prisma.ticketMessage.findMany({ where: { ticketId: id }, orderBy: { id: "asc" } });
  return Response.json({ data: { ticket, messages } });
}

// Reply as an agent, or close / reopen
export async function POST(request, { params }) {
  const { user, response } = await requireApiUser(request);
  if (response) return response;
  const { id } = await params;
  const ticket = await prisma.ticket.findUnique({ where: { id } });
  if (!ticket) return Response.json({ message: "Ticket not found" }, { status: 404 });
  const body = await request.json().catch(() => ({}));
  if (body.action === "close" || body.action === "reopen") {
    const t = await prisma.ticket.update({ where: { id }, data: { status: body.action === "close" ? "closed" : "open" } });
    return Response.json({ data: t });
  }
  const text = String(body.message || "").trim().slice(0, 5000);
  if (!text) return Response.json({ message: "Write a reply" }, { status: 400 });
  const [msg] = await prisma.$transaction([
    prisma.ticketMessage.create({ data: { ticketId: id, authorId: user.id, authorName: user.name, fromAgent: true, body: text } }),
    prisma.ticket.update({ where: { id }, data: { status: "answered", lastMessageAt: new Date(), agentId: user.id, agentName: user.name } }),
  ]);
  return Response.json({ data: msg }, { status: 201 });
}
