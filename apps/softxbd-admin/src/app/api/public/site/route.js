import { buildPublicSite, corsHeaders } from "@/lib/site-data";

// Public: everything ekhoneit.com shows. ekhoneit.com caches it and is told to refresh after each save.
export async function GET(request) {
  try {
    const data = await buildPublicSite();
    return Response.json(data, {
      headers: { ...corsHeaders(request), "Cache-Control": "public, max-age=30, stale-while-revalidate=300" },
    });
  } catch (error) {
    console.error("public site error:", error);
    return Response.json({ message: "Content is not available right now" }, { status: 503, headers: corsHeaders(request) });
  }
}

export function OPTIONS(request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}
