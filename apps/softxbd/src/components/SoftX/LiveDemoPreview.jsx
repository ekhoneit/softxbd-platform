"use client";

import { useState } from "react";
import LivePreviewFrame from "@/components/SoftX/LivePreviewFrame";

/**
 * Browser-style frame on the homepage with a Storefront / Admin toggle.
 * Both views are read-only and scrollable.
 */
export default function LiveDemoPreview({
  frontendUrl,
  adminUrl,
  brandName = "Demo",
  creds,
}) {
  const [view, setView] = useState("store");

  const views = {
    store: {
      label: "Storefront",
      href: frontendUrl,
      host: frontendUrl.replace(/^https?:\/\//, ""),
      src: frontendUrl,
      remoteScroll: false,
      title: `${brandName} live storefront`,
    },
    admin: {
      label: "Admin dashboard",
      href: adminUrl,
      host: adminUrl.replace(/^https?:\/\//, ""),
      src: `${adminUrl.replace(/\/$/, "")}/?preview=1`,
      remoteScroll: true,
      title: `${brandName} admin dashboard`,
    },
  };
  const current = views[view];

  return (
    <div className="mt-14 sm:mt-16 rounded-t-[6px] border border-b-0 border-line bg-white overflow-hidden">
      <div className="h-11 px-4 flex items-center gap-4 border-b border-line">
        <div className="hidden sm:flex gap-1.5" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full bg-line" />
          <span className="w-2.5 h-2.5 rounded-full bg-line" />
          <span className="w-2.5 h-2.5 rounded-full bg-line" />
        </div>

        <div
          role="tablist"
          aria-label="Preview"
          className="flex shrink-0 p-0.5 rounded-[4px] bg-mist text-[13px]"
        >
          {Object.entries(views).map(([key, v]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={view === key}
              onClick={() => setView(key)}
              className={`h-7 px-3 rounded-[3px] font-medium transition-colors ${
                view === key
                  ? "bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                  : "text-muted hover:text-ink"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        <a
          href={current.href}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:flex flex-1 min-w-0 max-w-md h-7 px-3 items-center rounded-[4px] bg-mist text-[13px] font-plexmono text-muted hover:text-ink truncate"
        >
          {current.host}
        </a>

        {creds && (
          <p className="hidden lg:block ml-auto text-[13px] text-muted whitespace-nowrap">
            Admin login{" "}
            <span className="font-plexmono text-ink">{creds.email}</span>{" "}
            <span className="font-plexmono text-ink">{creds.password}</span>
          </p>
        )}
      </div>

      <LivePreviewFrame
        key={view}
        src={current.src}
        title={current.title}
        remoteScroll={current.remoteScroll}
      />
    </div>
  );
}
