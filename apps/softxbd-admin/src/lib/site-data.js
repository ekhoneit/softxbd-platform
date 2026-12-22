import "server-only";
import { prisma } from "./db";
import defaults from "../../prisma/defaults.json";
import { ITEM_GROUPS } from "./resources";

const byOrder = [{ sortOrder: "asc" }, { id: "asc" }];

/** Everything ekhoneit.com needs, in one object (only rows marked "show on website"). */
export async function buildPublicSite() {
  const [settings, items, plans, demos, tutorials, testimonials, projects, logos] = await Promise.all([
    prisma.setting.findMany(),
    prisma.item.findMany({ where: { active: true }, orderBy: byOrder }),
    prisma.plan.findMany({ where: { active: true }, orderBy: byOrder }),
    prisma.demo.findMany({ where: { active: true }, orderBy: byOrder }),
    prisma.tutorial.findMany({ where: { active: true }, orderBy: byOrder }),
    prisma.testimonial.findMany({ where: { active: true }, orderBy: byOrder }),
    prisma.project.findMany({ where: { active: true }, orderBy: byOrder }),
    prisma.clientLogo.findMany({ where: { active: true }, orderBy: byOrder }),
  ]);
  const setting = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  const groups = Object.fromEntries(Object.keys(ITEM_GROUPS).map((g) => [g, []]));
  for (const it of items) {
    (groups[it.group] ||= []).push({ id: it.id, icon: it.icon, title: it.title, description: it.description });
  }
  const strip = ({ createdAt, updatedAt, active, sortOrder, ...rest }) => rest;
  return {
    site: { ...defaults.site, ...(setting.site || {}) },
    copy: mergeCopy(defaults.copy, setting.copy || {}),
    items: groups,
    plans: plans.map(strip),
    demos: demos.map(strip),
    tutorials: tutorials.map(strip),
    testimonials: testimonials.map(strip),
    projects: projects.map(strip),
    logos: logos.map(strip),
    updatedAt: new Date().toISOString(),
  };
}

/** Saved copy wins, but a newly added section heading still gets its default. */
export function mergeCopy(base, saved) {
  const out = {};
  for (const key of new Set([...Object.keys(base), ...Object.keys(saved)])) {
    out[key] = { ...(base[key] || {}), ...(saved[key] || {}) };
  }
  return out;
}

/** Ask ekhoneit.com to drop its cached copy so changes show right away. Never throws. */
export async function refreshWebsite() {
  const url = process.env.FRONTEND_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!url || !secret) return false;
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/api/revalidate`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-revalidate-secret": secret },
      body: JSON.stringify({ tag: "site" }),
      signal: AbortSignal.timeout(4000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const allowedOrigins = () =>
  (process.env.PUBLIC_ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

/** CORS headers for the public API (ekhoneit.com reads it server-side, the contact form posts from the browser). */
export function corsHeaders(request) {
  const origin = request.headers.get("origin");
  const list = allowedOrigins();
  const allow = origin && (list.includes(origin) || list.includes("*")) ? origin : list[0] || "";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
}
