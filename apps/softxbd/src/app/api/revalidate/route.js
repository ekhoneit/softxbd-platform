import { revalidateTag } from "next/cache";

// Called by the admin panel after every save so ekhoneit.com shows the change at once.
export async function POST(request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || request.headers.get("x-revalidate-secret") !== secret) {
    return Response.json({ ok: false }, { status: 401 });
  }
  revalidateTag("site", { expire: 0 });
  return Response.json({ ok: true, revalidated: "site" });
}
