import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { pickAgent } from "@/lib/chat";

const hits = new Map();
const tooMany = (key, limit, windowMs) => {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  return list.length > limit;
};
const ipOf = (r) => r.headers.get("cf-connecting-ip") || (r.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "x";

// Start a chat. Logged-in clients are linked to their account; guests give a name.
export async function POST(request) {
  if (tooMany(`start:${ipOf(request)}`, 5, 10 * 60 * 1000)) {
    return Response.json({ message: "কিছুক্ষণ পরে আবার চেষ্টা করুন" }, { status: 429 });
  }
  const body = await request.json().catch(() => ({}));
  const session = await auth.api.getSession({ headers: request.headers }).catch(() => null);
  const name = String(session?.user?.name || body.name || "").trim().slice(0, 80);
  const phone = String(session?.user?.phone || body.phone || "").trim().slice(0, 30) || null;
  const message = String(body.message || "").trim().slice(0, 2000);
  if (!name || !message) return Response.json({ message: "নাম আর মেসেজ লিখুন" }, { status: 400 });

  const agent = await pickAgent();
  const conversation = await prisma.chatConversation.create({
    data: {
      token: randomBytes(24).toString("base64url"),
      visitorName: name,
      visitorPhone: phone,
      userId: session?.user?.id || null,
      agentId: agent?.id || null,
      agentName: agent?.name || null,
      unreadForAgent: 1,
      messages: {
        create: [
          { sender: "visitor", authorName: name, body: message },
          {
            sender: "system",
            authorName: "EkhoneIT",
            body: agent ? `${agent.name} আপনার সাথে কথা বলবেন।` : "আমাদের টিম শিগগিরই উত্তর দেবে। এই পেজ খোলা রাখুন অথবা পরে এসে দেখুন।",
          },
        ],
      },
    },
    select: { id: true, token: true, agentName: true },
  });
  return Response.json({ data: conversation }, { status: 201 });
}
