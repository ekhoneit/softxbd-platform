import "server-only";
import defaults from "@/data/siteDefaults.json";

// Content comes from the admin panel (admin.ekhoneit.com). If it cannot be reached,
// the site still renders with the bundled default content.
const API = (process.env.SOFTX_API_URL || process.env.NEXT_PUBLIC_SOFTX_API_URL || "https://admin.ekhoneit.com").replace(/\/$/, "");

const withIds = (list) => (list || []).map((row, i) => ({ id: row.id ?? `d${i}`, ...row }));

export function defaultSite() {
  return {
    site: defaults.site,
    copy: defaults.copy,
    items: Object.fromEntries(Object.entries(defaults.items).map(([k, v]) => [k, withIds(v)])),
    plans: withIds(defaults.plans),
    demos: withIds(defaults.demos),
    tutorials: withIds(defaults.tutorials),
    testimonials: withIds(defaults.testimonials),
    projects: withIds(defaults.projects),
    logos: withIds(defaults.logos),
    fromDefaults: true,
  };
}

export async function getSite() {
  try {
    const res = await fetch(`${API}/api/public/site`, {
      next: { tags: ["site"], revalidate: 300 },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = await res.json();
    const base = defaultSite();
    return {
      ...data,
      site: { ...base.site, ...(data.site || {}) },
      copy: Object.fromEntries(Object.keys({ ...base.copy, ...(data.copy || {}) }).map((k) => [k, { ...(base.copy[k] || {}), ...(data.copy?.[k] || {}) }])),
      items: { ...Object.fromEntries(Object.keys(base.items).map((k) => [k, []])), ...(data.items || {}) },
      projects: data.projects || [],
      logos: data.logos || [],
    };
  } catch (error) {
    console.warn("[softx] admin API not reachable, using default content:", error.message);
    return defaultSite();
  }
}
