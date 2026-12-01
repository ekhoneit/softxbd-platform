"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Lock, Monitor, LayoutDashboard } from "lucide-react";
import LivePreviewFrame from "@/components/SoftX/LivePreviewFrame";

/**
 * Live demo showcase: the browser-style preview on the left, the list of demo
 * websites on the right. Unlocked demos switch the preview; locked ones are
 * shown as "coming soon" and can't be selected yet. When a locked demo goes
 * live, set `locked: false` and its `frontendUrl` / `adminUrl` in
 * demosCatalog.json and it becomes selectable automatically.
 */
export default function LiveDemoPreview({ demos = [], frontendUrl, adminUrl }) {
  const firstLive = demos.find((d) => !d.locked) || demos[0];
  const [activeId, setActiveId] = useState(firstLive?.id);
  const [view, setView] = useState("store");

  const active = demos.find((d) => d.id === activeId) || firstLive;
  const urls = useMemo(() => {
    // VoltGear's URLs come from env (Dokploy); other demos from the catalog
    const store = active?.frontendUrl || frontendUrl;
    const admin = active?.adminUrl || adminUrl;
    return { store, admin };
  }, [active, frontendUrl, adminUrl]);

  const views = {
    store: {
      label: "Storefront",
      icon: Monitor,
      href: urls.store,
      src: urls.store,
      remoteScroll: false,
      title: `${active?.brandName || "Demo"} live storefront`,
    },
    admin: {
      label: "Admin panel",
      icon: LayoutDashboard,
      href: urls.admin,
      src: `${String(urls.admin || "").replace(/\/$/, "")}/?preview=1`,
      remoteScroll: true,
      title: `${active?.brandName || "Demo"} admin dashboard`,
    },
  };
  const current = views[view];
  const host = String(current.href || "").replace(/^https?:\/\//, "");
  const creds = active?.demoCredentials;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* ---------- Preview ---------- */}
      <div className="lg:col-span-8 min-w-0">
        <div className="rounded-[6px] border border-line bg-white overflow-hidden shadow-[0_18px_40px_-24px_rgba(13,21,38,0.35)]">
          <div className="h-11 px-3 sm:px-4 flex items-center gap-3 border-b border-line">
            <div className="hidden sm:flex gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-line" />
              <span className="w-2.5 h-2.5 rounded-full bg-line" />
              <span className="w-2.5 h-2.5 rounded-full bg-line" />
            </div>
            <div role="tablist" aria-label="Preview" className="flex shrink-0 p-0.5 rounded-[4px] bg-mist text-[13px]">
              {Object.entries(views).map(([key, v]) => {
                const Icon = v.icon;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={view === key}
                    onClick={() => setView(key)}
                    className={`h-7 px-2.5 sm:px-3 inline-flex items-center gap-1.5 rounded-[3px] font-medium transition-colors ${
                      view === key ? "bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.08)]" : "text-muted hover:text-ink"
                    }`}
                  >
                    <Icon size={14} aria-hidden="true" />
                    {v.label}
                  </button>
                );
              })}
            </div>
            <a
              href={current.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex flex-1 min-w-0 h-7 px-3 items-center gap-1.5 rounded-[4px] bg-mist text-[13px] font-plexmono text-muted hover:text-ink"
              title="Open in a new tab"
            >
              <span className="truncate">{host}</span>
              <ArrowUpRight size={13} className="shrink-0 ml-auto" aria-hidden="true" />
            </a>
          </div>

          <LivePreviewFrame
            key={`${active?.id}-${view}`}
            src={current.src}
            title={current.title}
            remoteScroll={current.remoteScroll}
          />
        </div>
        <p className="mt-3 text-[13px] text-muted">
          This is the real working site, shown read-only. Scroll inside it, or open it in a new tab to click around.
        </p>
      </div>

      {/* ---------- Demo websites ---------- */}
      <aside className="lg:col-span-4" aria-label="Demo websites">
        <p className="text-sm font-medium text-ink">Demo websites</p>
        <ul className="mt-3 space-y-2.5">
          {demos.map((demo) => {
            const isActive = demo.id === active?.id;
            const locked = Boolean(demo.locked);
            return (
              <li key={demo.id}>
                <button
                  type="button"
                  disabled={locked}
                  aria-pressed={isActive}
                  onClick={() => !locked && setActiveId(demo.id)}
                  className={`w-full text-left rounded-[6px] border p-4 transition-colors ${
                    locked
                      ? "border-line bg-mist/60 cursor-not-allowed"
                      : isActive
                        ? "border-brand bg-white shadow-[inset_3px_0_0_var(--color-brand)]"
                        : "border-line bg-white hover:border-ink/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`text-[15px] font-semibold ${locked ? "text-ink/55" : "text-ink"}`}>{demo.brandName}</p>
                      <p className={`text-[13px] mt-0.5 ${locked ? "text-muted/80" : "text-muted"}`}>{demo.category}</p>
                    </div>
                    {locked ? (
                      <span className="shrink-0 inline-flex items-center gap-1 h-6 px-2 rounded-[3px] bg-white border border-line text-[12px] text-muted">
                        <Lock size={12} aria-hidden="true" /> Coming soon
                      </span>
                    ) : (
                      <span className="shrink-0 inline-flex items-center gap-1.5 h-6 px-2 rounded-[3px] bg-brand/10 text-[12px] font-medium text-brand">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand" aria-hidden="true" /> Live
                      </span>
                    )}
                  </div>
                  {isActive && !locked && (
                    <p className="mt-2 text-[13px] text-ink/75 leading-relaxed">{demo.description}</p>
                  )}
                  {locked && demo.description && (
                    <p className="mt-2 text-[13px] text-muted/90 leading-relaxed line-clamp-2">{demo.description}</p>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {active && !active.locked && (
          <div className="mt-5 pt-5 border-t border-line">
            {Array.isArray(active.highlights) && active.highlights.length > 0 && (
              <ul className="space-y-2">
                {active.highlights.map((h) => (
                  <li key={h} className="flex gap-2 text-[14px] text-ink">
                    <Check size={16} className="text-brand shrink-0 mt-0.5" aria-hidden="true" />
                    {h}
                  </li>
                ))}
              </ul>
            )}
            {creds && (
              <div className="mt-4 px-3 py-2.5 rounded-[4px] bg-mist text-[13px] text-muted">
                Admin login: <span className="font-plexmono text-ink">{creds.email}</span> /{" "}
                <span className="font-plexmono text-ink">{creds.password}</span>
              </div>
            )}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <a
                href={urls.store}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-[4px] bg-brand hover:bg-brand-dark text-white text-[14px] font-medium transition-colors"
              >
                Storefront <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a
                href={urls.admin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-[4px] border border-ink/20 hover:border-ink bg-white text-ink text-[14px] font-medium transition-colors"
              >
                Admin panel <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
            <p className="mt-3 text-[12px] text-muted leading-relaxed">
              Every visitor gets a private sandbox in their own browser. Add products or place orders. Nobody else sees your changes.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
