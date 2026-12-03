import { hashPassword } from "better-auth/crypto";
import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/session";

const ROLES = ["admin", "editor"];

// Change role or set a new password for a team member
export async function PATCH(request, { params }) {
  const { user: me, response } = await requireApiUser(request, { adminOnly: true });
  if (response) return response;
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  if (body.role !== undefined) {
    if (!ROLES.includes(body.role)) return Response.json({ message: "Unknown role" }, { status: 400 });
    if (id === me.id && body.role !== "admin") return Response.json({ message: "You cannot remove your own admin access" }, { status: 400 });
    await prisma.user.update({ where: { id }, data: { role: body.role } });
  }
  if (body.password !== undefined) {
    const password = String(body.password || "");
    if (password.length < 8) return Response.json({ message: "Password must be at least 8 characters" }, { status: 400 });
    const hash = await hashPassword(password);
    const updated = await prisma.account.updateMany({ where: { userId: id, providerId: "credential" }, data: { password: hash } });
    if (!updated.count) return Response.json({ message: "This account has no password login" }, { status: 400 });
    if (id !== me.id) await prisma.session.deleteMany({ where: { userId: id } }); // sign them out everywhere
  }
  return Response.json({ success: true });
}

export async function DELETE(request, { params }) {
  const { user: me, response } = await requireApiUser(request, { adminOnly: true });
  if (response) return response;
  const { id } = await params;
  if (id === me.id) return Response.json({ message: "You cannot delete your own account" }, { status: 400 });
  await prisma.user.deleteMany({ where: { id } });
  return Response.json({ success: true });
}
