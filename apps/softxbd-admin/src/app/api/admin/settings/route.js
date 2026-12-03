import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/session";
import { mergeCopy, refreshWebsite } from "@/lib/site-data";
import defaults from "../../../../../prisma/defaults.json";

const KEYS = ["site", "copy"];

// Only keys that exist in the defaults are stored, every value is a trimmed string
function cleanObject(template, input) {
  const out = {};
  for (const [k, v] of Object.entries(template)) {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = cleanObject(v, (input && input[k]) || {});
    } else if (input && k in input) {
      out[k] = String(input[k] ?? "").trim().slice(0, 4000);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export async function GET(request) {
  const { response } = await requireApiUser(request);
  if (response) return response;
  const rows = await prisma.setting.findMany({ where: { key: { in: KEYS } } });
  const saved = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return Response.json({
    data: { site: { ...defaults.site, ...(saved.site || {}) }, copy: mergeCopy(defaults.copy, saved.copy || {}) },
  });
}

export async function PUT(request) {
  const { response } = await requireApiUser(request);
  if (response) return response;
  const body = await request.json().catch(() => ({}));
  const writes = [];
  for (const key of KEYS) {
    if (!body[key]) continue;
    const value = cleanObject(defaults[key], body[key]);
    writes.push(prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } }));
  }
  if (!writes.length) return Response.json({ message: "Nothing to save" }, { status: 400 });
  await prisma.$transaction(writes);
  const refreshed = await refreshWebsite();
  return Response.json({ success: true, refreshed });
}
