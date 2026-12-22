import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/session";
import { pickAgent } from "@/lib/chat";

// Heartbeat from the admin panel (every 30s): marks the agent online, hands queued
// chats to online agents (fewest open chats first) and returns sidebar counts.
export async function POST(request) {
  const { user, response } = await requireApiUser(request);
  if (response) return response;
  const body = await request.json().catch(() => ({}));
  const data = { lastSeenAt: new Date() };
  if (typeof body.available === "boolean") data.chatAvailable = body.available;
  const me = await prisma.user.update({ where: { id: user.id }, data, select: { chatAvailable: true } });

  const queued = await prisma.chatConversation.findMany({ where: { status: "open", agentId: null }, orderBy: { createdAt: "asc" }, take: 20, select: { id: true } });
  for (const c of queued) {
    const agent = await pickAgent();
    if (!agent) break;
    await prisma.$transaction([
      prisma.chatConversation.updateMany({ where: { id: c.id, agentId: null }, data: { agentId: agent.id, agentName: agent.name } }),
      prisma.chatMessage.create({ data: { conversationId: c.id, sender: "system", authorName: "EkhoneIT", body: `${agent.name} আপনার সাথে কথা বলবেন।` } }),
    ]);
  }

  const [openTickets, myChats, unread, queue, newOrders] = await Promise.all([
    prisma.ticket.count({ where: { status: "open" } }),
    prisma.chatConversation.count({ where: { status: "open", agentId: user.id } }),
    prisma.chatConversation.aggregate({ where: { status: "open", agentId: user.id }, _sum: { unreadForAgent: true } }),
    prisma.chatConversation.count({ where: { status: "open", agentId: null } }),
    prisma.order.count({ where: { status: "pending" } }),
  ]);
  return Response.json({
    data: { available: me.chatAvailable, openTickets, myChats, unreadChats: unread._sum.unreadForAgent || 0, queue, newOrders },
  });
}
