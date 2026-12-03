import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/session";
import { RESOURCES } from "@/lib/resources";
import { refreshWebsite } from "@/lib/site-data";

// body: { resource, ids: [3, 1, 2] } -> sortOrder follows the array
export async function POST(request) {
  const { response } = await requireApiUser(request);
  if (response) return response;
  const { resource, ids } = await request.json().catch(() => ({}));
  const def = RESOURCES[resource];
  if (!def || !Array.isArray(ids) || ids.length > 500) return Response.json({ message: "Invalid order" }, { status: 400 });
  await prisma.$transaction(
    ids.map((id, i) => prisma[def.model].updateMany({ where: { id: Number(id) }, data: { sortOrder: i } }))
  );
  const refreshed = await refreshWebsite();
  return Response.json({ success: true, refreshed });
}
