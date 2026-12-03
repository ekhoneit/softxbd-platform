"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Lock, Monitor, LayoutDashboard, KeyRound } from "lucide-react";
import LivePreviewFrame from "@/components/SoftX/LivePreviewFrame";

/**
 * Live demo showcase: the browser-style preview on the left, the demo websites on
 * the right. Live demos switch the preview; coming-soon demos are locked.
 * Demos are managed in the admin panel (Demo websites).
 */
export default function LiveDemoPreview({ demos = [], note }) {
  const firstLive = demos.find((d) => d.status === "live" && d.storefrontUrl) || demos[0];
  const [activeId, setActiveId] = useState(firstLive?.id);
  const [view, setView] = useState("store");
  const active = demos.find((d) => d.id === activeId) || firstLive;
  if (!active) return null;

  const views = {
    store: { label: "স্টোরফ্রন্ট", icon: Monitor, href: active.storefrontUrl, src: active.storefrontUrl, remoteScroll: false },
    admin: {
      label: "অ্যাডমিন প্যানেল",
      icon: LayoutDashboard,
      href: active.adminUrl,
      src: active.adminUrl ? `${String(active.adminUrl).replace(/\/$/, "")}/?preview=1` : "",
      remoteScroll: true,
    },
  };
  const current = views[view].src ? views[view] : views.store;
  const host = String(current.href || "").replace(/^https?:\/\//, "");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      <div className="lg:col-span-8 min-w-0">
        <div className="rounded-[6px] border border-line bg-surface overflow-hidden shadow-[0_18px_40px_-24px_rgba(13,21,38,0.35)]">
          <div className="h-11 px-3 sm:px-4 flex items-center gap-3 border-b border-line">
            <div className="hidden sm:flex gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-line" />
              <span className="w-2.5 h-2.5 rounded-full bg-line" />
              <span className="w-2.5 h-2.5 rounded-full bg-line" />
            </div>
            <div role="tablist" aria-label="প্রিভিউ" className="flex shrink-0 p-0.5 rounded-[4px] bg-mist text-[14px]">
              {Object.entries(views).map(([key, v]) => {
                const Icon = v.icon;
                const disabled = !v.src;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={view === key}
                    disabled={disabled}
                    onClick={() => setView(key)}
                    className={`h-7 px-2.5 sm:px-3 inline-flex items-center gap-1.5 rounded-[3px] font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      view === key ? "bg-surface text-ink shadow-[0_1px_2px_rgba(0,0,0,0.08)]" : "text-muted hover:text-ink"
                    }`}
                  >
                    <Icon size={14} aria-hidden="true" />
                    {v.label}
                  </button>
                );
              })}
            </div>
            {current.href && (
              <a
                href={current.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:flex flex-1 min-w-0 h-7 px-3 items-center gap-1.5 rounded-[4px] bg-mist text-[12.5px] font-mono text-muted hover:text-ink"
                title="নতুন ট্যাবে খুলুন"
              >
                <span className="truncate">{host}</span>
                <ArrowUpRight size={13} className="shrink-0 ml-auto" aria-hidden="true" />
              </a>
            )}
          </div>
          {current.src ? (
            <LivePreviewFrame key={`${active.id}-${view}`} src={current.src} title={`${active.brandName} ${current.label}`} remoteScroll={current.remoteScroll} />
          ) : (
            <div className="aspect-[1440/860] flex items-center justify-center bg-mist text-muted text-[15px]">প্রিভিউ শিগগিরই আসছে</div>
          )}
        </div>
        {note && <p className="mt-3 text-[14px] text-muted">{note}</p>}
      </div>

      <aside className="lg:col-span-4" aria-label="ডেমো ওয়েবসাইট">
        <p className="text-[14px] font-medium text-muted">ডেমো ওয়েবসাইট</p>
        <ul className="mt-3 space-y-2.5">
          {demos.map((demo) => {
            const isActive = demo.id === active.id;
            const locked = demo.status !== "live" || !demo.storefrontUrl;
            return (
              <li key={demo.id}>
                <button
                  type="button"
                  disabled={locked}
                  aria-pressed={isActive}
                  onClick={() => {
                    setActiveId(demo.id);
                    setView("store");
                  }}
                  className={`w-full text-left rounded-[6px] border p-4 transition-colors ${
                    locked
                      ? "border-line bg-mist cursor-not-allowed"
                      : isActive
                        ? "border-brand bg-surface shadow-[inset_3px_0_0_var(--sx-brand)] cursor-default"
                        : "border-line bg-surface hover:border-ink/40 cursor-pointer"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    {demo.thumbnail && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={demo.thumbnail}
                        alt=""
                        loading="lazy"
                        className={`h-12 w-12 shrink-0 rounded-[4px] border border-line bg-surface object-contain p-1 ${locked ? "opacity-50 grayscale" : ""}`}
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`text-[16px] font-semibold ${locked ? "text-ink/55" : "text-ink"}`}>{demo.brandName}</p>
                      <p className="text-[14px] mt-0.5 text-muted">{demo.category}</p>
                    </div>
                    {locked ? (
                      <span className="shrink-0 inline-flex items-center gap-1 h-6 px-2 rounded-[3px] bg-surface border border-line text-[12.5px] text-muted">
                        <Lock size={12} aria-hidden="true" /> শিগগিরই
                      </span>
                    ) : (
                      <span className="shrink-0 inline-flex items-center gap-1.5 h-6 px-2 rounded-[3px] bg-brand-soft text-[12.5px] font-medium text-brand">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" aria-hidden="true" /> লাইভ
                      </span>
                    )}
                  </div>
                  {demo.description && (isActive || locked) && (
                    <p className={`mt-2 text-[14px] leading-relaxed ${locked ? "text-muted line-clamp-2" : "text-ink/80"}`}>{demo.description}</p>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {active.status === "live" && (
          <div className="mt-5 pt-5 border-t border-line">
            {active.highlights?.length > 0 && (
              <ul className="space-y-2">
                {active.highlights.map((h) => (
                  <li key={h} className="flex gap-2 text-[15px] text-ink">
                    <Check size={17} className="text-brand shrink-0 mt-0.5" aria-hidden="true" />
                    {h}
                  </li>
                ))}
              </ul>
            )}
            {active.loginEmail && (
              <div className="mt-4 px-3 py-2.5 rounded-[4px] bg-mist border border-line text-[13.5px] text-muted flex items-start gap-2">
                <KeyRound size={15} className="shrink-0 mt-0.5 text-brand" aria-hidden="true" />
                <span>
                  অ্যাডমিন লগইন: <span className="font-mono text-ink">{active.loginEmail}</span>
                  {active.loginPassword && (
                    <>
                      {" / "}
                      <span className="font-mono text-ink">{active.loginPassword}</span>
                    </>
                  )}
                </span>
              </div>
            )}
            <div className="mt-4 grid grid-cols-2 gap-2">
              {active.storefrontUrl && (
                <a href={active.storefrontUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1.5 h-11 px-3 rounded-[4px] bg-brand hover:bg-brand-dark text-white text-[15px] font-medium transition-colors">
                  স্টোরফ্রন্ট <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              )}
              {active.adminUrl && (
                <a href={active.adminUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1.5 h-11 px-3 rounded-[4px] border border-ink/20 hover:border-ink bg-surface text-ink text-[15px] font-medium transition-colors">
                  অ্যাডমিন <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              )}
            </div>
            <p className="mt-3 text-[13px] text-muted leading-relaxed">
              প্রত্যেক ভিজিটর নিজের ব্রাউজারে আলাদা ডেমো পান। প্রোডাক্ট যোগ করুন বা অর্ডার দিন, আপনার পরিবর্তন আর কেউ দেখবে না।
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
