import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/session";

const STATUSES = ["new", "contacted", "won", "lost"];

export async function PATCH(request, { params }) {
  const { response } = await requireApiUser(request);
  if (response) return response;
  const id = parseInt((await params).id, 10);
  const body = await request.json().catch(() => ({}));
  const data = {};
  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) return Response.json({ message: "Unknown status" }, { status: 400 });
    data.status = body.status;
  }
  if (body.note !== undefined) data.note = String(body.note || "").trim().slice(0, 2000) || null;
  try {
    const row = await prisma.lead.update({ where: { id }, data });
    return Response.json({ data: row });
  } catch {
    return Response.json({ message: "This lead no longer exists" }, { status: 404 });
  }
}

export async function DELETE(request, { params }) {
  const { response } = await requireApiUser(request, { adminOnly: true });
  if (response) return response;
  const id = parseInt((await params).id, 10);
  await prisma.lead.deleteMany({ where: { id } });
  return Response.json({ success: true });
}
