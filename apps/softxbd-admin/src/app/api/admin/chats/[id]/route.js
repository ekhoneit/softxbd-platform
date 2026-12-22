import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/session";

// Messages since ?after=<id>; opening the chat marks it read for this agent
export async function GET(request, { params }) {
  const { user, response } = await requireApiUser(request);
  if (response) return response;
  const { id } = await params;
  const after = parseInt(new URL(request.url).searchParams.get("after") || "0", 10) || 0;
  const conv = await prisma.chatConversation.findUnique({ where: { id } });
  if (!conv) return Response.json({ message: "Chat not found" }, { status: 404 });
  const messages = await prisma.chatMessage.findMany({ where: { conversationId: id, id: { gt: after } }, orderBy: { id: "asc" }, take: 300 });
  if (conv.unreadForAgent && (conv.agentId === user.id || !conv.agentId)) {
    await prisma.chatConversation.update({ where: { id }, data: { unreadForAgent: 0 } });
  }
  const { token, ...safe } = conv;
  let client = null;
  if (conv.userId) client = await prisma.user.findUnique({ where: { id: conv.userId }, select: { id: true, name: true, email: true, phone: true, company: true } });
  return Response.json({ data: { conversation: safe, messages, client } });
}

// Reply, take from the queue, transfer, close or reopen
export async function POST(request, { params }) {
  const { user, response } = await requireApiUser(request);
  if (response) return response;
  const { id } = await params;
  const conv = await prisma.chatConversation.findUnique({ where: { id } });
  if (!conv) return Response.json({ message: "Chat not found" }, { status: 404 });
  const body = await request.json().catch(() => ({}));
  const system = (text) => prisma.chatMessage.create({ data: { conversationId: id, sender: "system", authorName: "EkhoneIT", body: text } });

  if (body.action === "take") {
    await prisma.$transaction([
      prisma.chatConversation.update({ where: { id }, data: { agentId: user.id, agentName: user.name, status: "open" } }),
      system(`${user.name} আপনার সাথে কথা বলবেন।`),
    ]);
    return Response.json({ success: true });
  }
  if (body.action === "transfer") {
    const to = await prisma.user.findFirst({ where: { id: String(body.agentId || ""), role: { in: ["admin", "editor"] } }, select: { id: true, name: true } });
    if (!to) return Response.json({ message: "Choose an agent" }, { status: 400 });
    await prisma.$transaction([
      prisma.chatConversation.update({ where: { id }, data: { agentId: to.id, agentName: to.name, unreadForAgent: { increment: 1 } } }),
      system(`${to.name} এখন আপনার সাথে কথা বলবেন।`),
    ]);
    return Response.json({ success: true });
  }
  if (body.action === "close" || body.action === "reopen") {
    await prisma.$transaction([
      prisma.chatConversation.update({ where: { id }, data: { status: body.action === "close" ? "closed" : "open" } }),
      system(body.action === "close" ? "চ্যাট শেষ হয়েছে। আরও কিছু জানার থাকলে আবার লিখুন।" : "চ্যাট আবার চালু হয়েছে।"),
    ]);
    return Response.json({ success: true });
  }
  const text = String(body.message || "").trim().slice(0, 2000);
  if (!text) return Response.json({ message: "Write a message" }, { status: 400 });
  const ops = [
    prisma.chatMessage.create({ data: { conversationId: id, sender: "agent", authorName: user.name, body: text } }),
    prisma.chatConversation.update({
      where: { id },
      data: {
        lastMessageAt: new Date(),
        unreadForVisitor: { increment: 1 },
        unreadForAgent: 0,
        status: "open",
        // replying to a queued chat takes it
        ...(conv.agentId ? {} : { agentId: user.id, agentName: user.name }),
      },
    }),
  ];
  const [msg] = await prisma.$transaction(ops);
  return Response.json({ data: msg }, { status: 201 });
}
