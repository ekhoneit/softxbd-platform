import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/session";

const ROLES = ["admin", "editor"];

export async function GET(request) {
  const { response } = await requireApiUser(request);
  if (response) return response;
  const users = await prisma.user.findMany({
    where: { role: { in: ["admin", "editor"] } },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, role: true, createdAt: true, sessions: { select: { updatedAt: true }, orderBy: { updatedAt: "desc" }, take: 1 } },
  });
  return Response.json({ data: users.map(({ sessions, ...u }) => ({ ...u, lastActive: sessions[0]?.updatedAt || null })) });
}

// Admin creates an account. No email verification: the person can sign in right away.
export async function POST(request) {
  const { response } = await requireApiUser(request, { adminOnly: true });
  if (response) return response;
  const body = await request.json().catch(() => ({}));
  const name = String(body.name || "").trim().slice(0, 120);
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const role = ROLES.includes(body.role) ? body.role : "editor";
  if (!name) return Response.json({ message: "Name is required" }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ message: "Enter a valid email" }, { status: 400 });
  if (password.length < 8) return Response.json({ message: "Password must be at least 8 characters" }, { status: 400 });
  if (await prisma.user.findUnique({ where: { email } })) {
    return Response.json({ message: "An account with this email already exists" }, { status: 409 });
  }
  const id = randomUUID();
  const hash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      id, name, email, role, emailVerified: true,
      accounts: { create: { id: randomUUID(), accountId: id, providerId: "credential", password: hash } },
    },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  return Response.json({ data: { ...user, lastActive: null } }, { status: 201 });
}
