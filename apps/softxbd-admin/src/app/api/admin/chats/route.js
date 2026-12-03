import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/session";

// Inbox: mine | queue (waiting for an agent) | all (admins) | closed
export async function GET(request) {
  const { user, response } = await requireApiUser(request);
  if (response) return response;
  const scope = new URL(request.url).searchParams.get("scope") || "mine";
  const where =
    scope === "queue" ? { status: "open", agentId: null }
    : scope === "closed" ? { status: "closed", ...(user.role === "admin" ? {} : { agentId: user.id }) }
    : scope === "all" && user.role === "admin" ? { status: "open" }
    : { status: "open", agentId: user.id };
  const rows = await prisma.chatConversation.findMany({
    where,
    orderBy: { lastMessageAt: "desc" },
    take: 100,
    include: { messages: { orderBy: { id: "desc" }, take: 1, select: { body: true, sender: true } } },
  });
  return Response.json({
    data: rows.map(({ messages, token, ...c }) => ({ ...c, lastMessage: messages[0] || null })),
  });
}
