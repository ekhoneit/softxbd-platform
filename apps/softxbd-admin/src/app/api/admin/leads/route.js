import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/session";

export async function GET(request) {
  const { response } = await requireApiUser(request);
  if (response) return response;
  const status = new URL(request.url).searchParams.get("status");
  const rows = await prisma.lead.findMany({
    where: status && status !== "all" ? { status } : {},
    orderBy: { createdAt: "desc" },
    take: 500,
  });
  return Response.json({ data: rows });
}
