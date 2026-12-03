import "server-only";
import { prisma } from "./db";

export const ONLINE_MS = 2 * 60 * 1000; // an agent is online if the admin panel pinged in the last 2 minutes

/**
 * Pick the agent for a new chat: online staff who take chats, with the fewest open chats.
 * Returns null when nobody is online (the chat waits in the queue).
 */
export async function pickAgent() {
  const agents = await prisma.user.findMany({
    where: { role: { in: ["admin", "editor"] }, chatAvailable: true, lastSeenAt: { gte: new Date(Date.now() - ONLINE_MS) } },
    select: { id: true, name: true },
  });
  if (!agents.length) return null;
  const loads = await prisma.chatConversation.groupBy({
    by: ["agentId"],
    where: { status: "open", agentId: { in: agents.map((a) => a.id) } },
    _count: { _all: true },
  });
  const load = Object.fromEntries(loads.map((l) => [l.agentId, l._count._all]));
  agents.sort((a, b) => (load[a.id] || 0) - (load[b.id] || 0) || Math.random() - 0.5);
  return agents[0];
}
