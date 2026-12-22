import Link from "next/link";
import { Inbox, MonitorPlay, PlayCircle, Star, Tag, ArrowUpRight, CircleCheck, CircleAlert, ChevronRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { Card, PageHeader, Badge } from "@/components/ui";
import defaults from "../../../prisma/defaults.json";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

const fmt = (d) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function Dashboard() {
  const user = await requireUser();
  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
  const [newLeads, weekLeads, totalLeads, liveDemos, tutorials, tutorialsNoVideo, reviews, plans, recent, siteRow] = await Promise.all([
    prisma.lead.count({ where: { status: "new" } }),
    prisma.lead.count({ where: { createdAt: { gte: weekAgo } } }),
    prisma.lead.count(),
    prisma.demo.count({ where: { active: true, status: "live" } }),
    prisma.tutorial.count({ where: { active: true } }),
    prisma.tutorial.count({ where: { active: true, OR: [{ youtubeUrl: null }, { youtubeUrl: "" }] } }),
    prisma.testimonial.count({ where: { active: true } }),
    prisma.plan.count({ where: { active: true } }),
    prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.setting.findUnique({ where: { key: "site" } }),
  ]);
  const site = { ...defaults.site, ...(siteRow?.value || {}) };

  const stats = [
    { label: "New leads", value: newLeads, note: `${weekLeads} this week · ${totalLeads} total`, href: "/leads", icon: Inbox, accent: true },
    { label: "Live demos", value: liveDemos, note: "Clickable on ekhoneit.com", href: "/demos", icon: MonitorPlay },
    { label: "Video tutorials", value: tutorials, note: tutorialsNoVideo ? `${tutorialsNoVideo} without a video link` : "All have a video", href: "/tutorials", icon: PlayCircle },
    { label: "Reviews", value: reviews, note: reviews ? "Showing on the website" : "Section hidden until you add one", href: "/reviews", icon: Star },
  ];

  const checks = [
    { ok: site.phone && !/1700-000000/.test(site.phone), text: "Real phone number on the website", href: "/website" },
    { ok: Boolean(site.whatsapp), text: "WhatsApp number added", href: "/website" },
    { ok: reviews > 0, text: "At least one client review", href: "/reviews" },
    { ok: tutorials > 0 && tutorialsNoVideo === 0, text: "Every tutorial has a YouTube link", href: "/tutorials" },
    { ok: plans > 0, text: "Pricing plans are showing", href: "/pricing" },
    { ok: Boolean(site.facebook), text: "Facebook page linked", href: "/website" },
  ];
  const done = checks.filter((c) => c.ok).length;

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description="What is happening on ekhoneit.com, and what is left to finish."
        actions={
          <a href={process.env.NEXT_PUBLIC_WEBSITE_URL || "https://ekhoneit.com"} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md bg-brand text-white text-[14px] font-medium hover:bg-brand-strong">
            Open ekhoneit.com <ArrowUpRight size={15} />
          </a>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.label} href={s.href} className="group">
              <Card className={`relative h-full p-5 transition-colors group-hover:border-line-strong ${s.accent && s.value ? "border-brand/40" : ""}`}>
                <div className="flex items-start justify-between">
                  <p className="text-[13px] font-medium text-muted">{s.label}</p>
                  <span className={`flex h-8 w-8 items-center justify-center rounded-md ${s.accent && s.value ? "bg-brand text-white" : "bg-surface-2 text-muted"}`}>
                    <Icon size={16} />
                  </span>
                </div>
                <p className="mt-3 font-mono text-[32px] leading-none font-medium text-ink tabular-nums">{s.value}</p>
                <p className="mt-2 text-[13px] text-muted">{s.note}</p>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr] items-start">
        <Card>
          <div className="flex items-center justify-between px-5 py-4 border-b border-line">
            <h2 className="text-[15px] font-semibold text-ink">Latest messages</h2>
            <Link href="/leads" className="text-[13px] font-medium text-brand hover:underline">All leads</Link>
          </div>
          {recent.length === 0 ? (
            <p className="px-5 py-10 text-center text-[14px] text-muted">No messages yet. They arrive here from the contact form on ekhoneit.com.</p>
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((l) => (
                <li key={l.id}>
                  <Link href="/leads" className="flex items-center gap-3 px-5 py-3 hover:bg-surface-2">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${l.status === "new" ? "bg-brand" : "bg-line-strong"}`} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-ink">{l.name}{l.business ? <span className="text-muted font-normal"> · {l.business}</span> : null}</p>
                      <p className="truncate text-[13px] text-muted">{l.message || l.phone}</p>
                    </div>
                    <span className="shrink-0 text-[12px] text-muted">{fmt(l.createdAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="px-5 py-4 border-b border-line flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-ink">Website checklist</h2>
            <Badge tone={done === checks.length ? "success" : "warning"}>{done}/{checks.length}</Badge>
          </div>
          <div className="px-5 pt-4">
            <div className="h-1.5 rounded-full bg-surface-2 overflow-hidden">
              <div className="h-full bg-brand rounded-full" style={{ width: `${(done / checks.length) * 100}%` }} />
            </div>
          </div>
          <ul className="p-2 pt-3">
            {checks.map((c) => (
              <li key={c.text}>
                <Link href={c.href} className="flex items-center gap-2.5 px-3 py-2 rounded-md hover:bg-surface-2 text-[14px]">
                  {c.ok ? <CircleCheck size={16} className="text-success shrink-0" /> : <CircleAlert size={16} className="text-warning shrink-0" />}
                  <span className={`flex-1 ${c.ok ? "text-muted line-through decoration-line-strong" : "text-ink"}`}>{c.text}</span>
                  {!c.ok && <ChevronRight size={15} className="text-muted" />}
                </Link>
              </li>
            ))}
          </ul>
          <div className="px-5 py-3 border-t border-line flex items-center gap-2 text-[13px] text-muted">
            <Tag size={14} /> {plans} pricing plan{plans === 1 ? "" : "s"} live
          </div>
        </Card>
      </div>
    </>
  );
}
