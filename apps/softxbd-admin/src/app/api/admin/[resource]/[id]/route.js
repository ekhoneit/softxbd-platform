import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/session";
import { RESOURCES, cleanInput, richTextFields } from "@/lib/resources";
import { cleanRichText } from "@/lib/sanitize";
import { refreshWebsite } from "@/lib/site-data";

async function load(params) {
  const { resource, id } = await params;
  const def = RESOURCES[resource];
  const num = parseInt(id, 10);
  if (!def || !Number.isFinite(num)) return {};
  return { resource, def, id: num };
}

export async function PATCH(request, { params }) {
  const { response } = await requireApiUser(request);
  if (response) return response;
  const { resource, def, id } = await load(params);
  if (!def) return Response.json({ message: "Not found" }, { status: 404 });
  const body = await request.json().catch(() => ({}));
  const { data, error } = cleanInput(resource, body, { partial: true });
  if (error) return Response.json({ message: error }, { status: 400 });
  const group = resource === "items" ? (await prisma.item.findUnique({ where: { id }, select: { group: true } }))?.group : null;
  for (const name of richTextFields(resource, group)) if (name in data) data[name] = cleanRichText(data[name]);
  try {
    const row = await prisma[def.model].update({ where: { id }, data });
    const refreshed = await refreshWebsite();
    return Response.json({ data: row, refreshed });
  } catch {
    return Response.json({ message: "This item no longer exists" }, { status: 404 });
  }
}

export async function DELETE(request, { params }) {
  const { response } = await requireApiUser(request);
  if (response) return response;
  const { def, id } = await load(params);
  if (!def) return Response.json({ message: "Not found" }, { status: 404 });
  await prisma[def.model].deleteMany({ where: { id } });
  const refreshed = await refreshWebsite();
  return Response.json({ success: true, refreshed });
}
