import { prisma } from "@/lib/db";

// Guests prove access with the token they got when the chat started.
async function load(request, params, token) {
  const { id } = await params;
  const conv = await prisma.chatConversation.findUnique({ where: { id } });
  if (!conv || !token || conv.token !== token) return null;
  return conv;
}

// New messages since ?after=<id> (the widget polls every few seconds)
export async function GET(request, { params }) {
  const url = new URL(request.url);
  const conv = await load(request, params, url.searchParams.get("token"));
  if (!conv) return Response.json({ message: "চ্যাট পাওয়া যায়নি" }, { status: 404 });
  const after = parseInt(url.searchParams.get("after") || "0", 10) || 0;
  const messages = await prisma.chatMessage.findMany({
    where: { conversationId: conv.id, id: { gt: after } },
    orderBy: { id: "asc" },
    take: 200,
    select: { id: true, sender: true, authorName: true, body: true, createdAt: true },
  });
  if (conv.unreadForVisitor) await prisma.chatConversation.update({ where: { id: conv.id }, data: { unreadForVisitor: 0 } });
  return Response.json({ data: { status: conv.status, agentName: conv.agentName, messages } });
}

export async function POST(request, { params }) {
  const body = await request.json().catch(() => ({}));
  const conv = await load(request, params, body.token);
  if (!conv) return Response.json({ message: "চ্যাট পাওয়া যায়নি" }, { status: 404 });
  const text = String(body.message || "").trim().slice(0, 2000);
  if (!text) return Response.json({ message: "মেসেজ লিখুন" }, { status: 400 });
  const [msg] = await prisma.$transaction([
    prisma.chatMessage.create({ data: { conversationId: conv.id, sender: "visitor", authorName: conv.visitorName, body: text } }),
    prisma.chatConversation.update({
      where: { id: conv.id },
      data: { status: "open", lastMessageAt: new Date(), unreadForAgent: { increment: 1 } },
    }),
  ]);
  return Response.json({ data: msg }, { status: 201 });
}
