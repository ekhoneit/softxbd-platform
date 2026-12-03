import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/session";
import { RESOURCES, ITEM_GROUPS, cleanInput, richTextFields } from "@/lib/resources";
import { cleanRichText } from "@/lib/sanitize";
import { refreshWebsite } from "@/lib/site-data";

const orderBy = [{ sortOrder: "asc" }, { id: "asc" }];

export async function GET(request, { params }) {
  const { response } = await requireApiUser(request);
  if (response) return response;
  const { resource } = await params;
  const def = RESOURCES[resource];
  if (!def) return Response.json({ message: "Not found" }, { status: 404 });
  const group = new URL(request.url).searchParams.get("group");
  if (resource === "items" && !ITEM_GROUPS[group]) return Response.json({ message: "Unknown group" }, { status: 400 });
  const rows = await prisma[def.model].findMany({ where: resource === "items" ? { group } : {}, orderBy });
  return Response.json({ data: rows });
}

export async function POST(request, { params }) {
  const { response } = await requireApiUser(request);
  if (response) return response;
  const { resource } = await params;
  const def = RESOURCES[resource];
  if (!def) return Response.json({ message: "Not found" }, { status: 404 });
  const body = await request.json().catch(() => ({}));
  const { data, error } = cleanInput(resource, body);
  if (error) return Response.json({ message: error }, { status: 400 });
  if (resource === "items") {
    if (!ITEM_GROUPS[body.group]) return Response.json({ message: "Unknown group" }, { status: 400 });
    data.group = body.group;
  }
  for (const name of richTextFields(resource, data.group)) if (name in data) data[name] = cleanRichText(data[name]);
  const last = await prisma[def.model].findFirst({
    where: resource === "items" ? { group: data.group } : {},
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });
  const row = await prisma[def.model].create({ data: { ...data, sortOrder: (last?.sortOrder ?? -1) + 1 } });
  const refreshed = await refreshWebsite();
  return Response.json({ data: row, refreshed }, { status: 201 });
}
