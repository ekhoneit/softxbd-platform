import { prisma } from "@/lib/db";
import { corsHeaders } from "@/lib/site-data";

// Contact form on ekhoneit.com -> Leads in the admin panel.
// Light spam protection: a hidden "website" field bots fill in, and a per-IP limit.
const hits = new Map();
const LIMIT = 5; // messages
const WINDOW_MS = 10 * 60 * 1000; // per 10 minutes

const clientIp = (request) =>
  request.headers.get("cf-connecting-ip") ||
  request.headers.get("x-real-ip") ||
  (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
  "unknown";

const clean = (v, max) => String(v ?? "").trim().slice(0, max);

export async function POST(request) {
  const headers = corsHeaders(request);
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false, message: "Invalid request" }, { status: 400, headers });
  }
  if (body.website) return Response.json({ success: true }, { headers }); // honeypot

  const ip = clientIp(request);
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) {
    return Response.json({ success: false, message: "অনেকবার চেষ্টা করেছেন। কিছুক্ষণ পরে আবার চেষ্টা করুন।" }, { status: 429, headers });
  }

  const name = clean(body.name, 120);
  const phone = clean(body.phone, 30);
  const digits = phone.replace(/[^\d০-৯]/g, "");
  if (!name || digits.length < 10) {
    return Response.json({ success: false, message: "নাম আর সঠিক ফোন নম্বর দিন।" }, { status: 400, headers });
  }
  const email = clean(body.email, 160);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ success: false, message: "ইমেইল ঠিকানাটি সঠিক নয়।" }, { status: 400, headers });
  }

  recent.push(now);
  hits.set(ip, recent);

  await prisma.lead.create({
    data: {
      name,
      phone,
      email: email || null,
      business: clean(body.business, 160) || null,
      message: clean(body.message, 2000) || null,
      source: clean(body.source, 60) || "ekhoneit.com",
    },
  });
  return Response.json({ success: true }, { status: 201, headers });
}

export function OPTIONS(request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}
