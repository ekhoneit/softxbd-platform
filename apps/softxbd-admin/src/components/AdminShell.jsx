"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Type, LayoutGrid, Tag, MonitorPlay, PlayCircle, Star, Inbox, Users, UserCog, Briefcase, Building2,
  Package, Contact, LifeBuoy, MessagesSquare,
  LogOut, ExternalLink, Menu, X,
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { authClient } from "@/lib/auth-client";

const NAV = [
  { section: "Overview", items: [{ href: "/", label: "Dashboard", icon: LayoutDashboard }] },
  {
    section: "Website",
    items: [
      { href: "/website", label: "Website text", icon: Type },
      { href: "/blocks", label: "Homepage blocks", icon: LayoutGrid },
      { href: "/pricing", label: "Pricing", icon: Tag },
      { href: "/demos", label: "Demo websites", icon: MonitorPlay },
      { href: "/works", label: "Our works", icon: Briefcase },
      { href: "/clients", label: "Trusted by", icon: Building2 },
      { href: "/tutorials", label: "Video tutorials", icon: PlayCircle },
      { href: "/reviews", label: "Reviews", icon: Star },
    ],
  },
  {
    section: "Clients",
    items: [
      { href: "/chat", label: "Live chat", icon: MessagesSquare, badgeKey: "unreadChats" },
      { href: "/orders", label: "Orders", icon: Package, badgeKey: "newOrders" },
      { href: "/accounts", label: "Clients", icon: Contact },
      { href: "/tickets", label: "Tickets", icon: LifeBuoy, badgeKey: "openTickets" },
    ],
  },
  { section: "Sales", items: [{ href: "/leads", label: "Leads", icon: Inbox, badgeKey: "newLeads" }] },
  {
    section: "Account",
    items: [
      { href: "/team", label: "Team", icon: Users },
      { href: "/account", label: "My account", icon: UserCog },
    ],
  },
];

const isActive = (pathname, href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

function SidebarContent({ user, counts, onNavigate }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col bg-sidebar text-white">
      <div className="h-16 px-5 flex items-center gap-3 border-b border-sidebar-line">
        <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white">
          <Image src="/softx-favicon.png" alt="" width={22} height={22} className="h-[22px] w-[22px] object-contain" />
        </span>
        <div className="leading-tight">
          <p className="text-[15px] font-semibold">EkhoneIT</p>
          <p className="text-[11px] uppercase tracking-[0.16em] text-white/45">Admin console</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Admin">
        {NAV.map((group) => (
          <div key={group.section} className="mb-5">
            <p className="px-3 mb-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-white/35">{group.section}</p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;
                const badge = item.badgeKey ? counts?.[item.badgeKey] : 0;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={`group relative flex items-center gap-3 h-10 px-3 rounded-md text-[14px] transition-colors ${
                        active ? "bg-white/[0.08] text-white" : "text-white/60 hover:text-white hover:bg-white/[0.04]"
                      }`}
                    >
                      {active && <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-brand" aria-hidden="true" />}
                      <Icon size={17} className={active ? "text-brand" : "text-white/45 group-hover:text-white/80"} />
                      <span className="flex-1">{item.label}</span>
                      {badge > 0 && (
                        <span className="min-w-5 h-5 px-1.5 rounded bg-brand text-[11px] font-semibold flex items-center justify-center">{badge}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-sidebar-line">
        <div className="flex items-center gap-3 px-2 py-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand text-[14px] font-semibold uppercase">
            {(user.name || user.email || "?").slice(0, 1)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium">{user.name}</p>
            <p className="truncate text-[12px] text-white/45">{user.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminShell({ user, counts: initialCounts, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [counts, setCounts] = useState(initialCounts || {});
  const lastUnread = useRef(null);

  // Heartbeat: marks this agent online (live chat is shared between online agents),
  // hands waiting chats out, and refreshes the sidebar badges.
  useEffect(() => {
    let stop = false;
    const beat = async () => {
      try {
        const res = await fetch("/api/admin/presence", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
        if (!res.ok || stop) return;
        const { data } = await res.json();
        setCounts((c) => ({ ...c, ...data }));
        if (lastUnread.current !== null && data.unreadChats > lastUnread.current && !window.location.pathname.startsWith("/chat")) {
          toast("New live chat message", { icon: "💬" });
        }
        lastUnread.current = data.unreadChats;
        document.title = document.title.replace(/^\(\d+\) /, "");
        if (data.unreadChats > 0) document.title = `(${data.unreadChats}) ${document.title}`;
      } catch {}
    };
    beat();
    const t = setInterval(beat, 30000);
    return () => {
      stop = true;
      clearInterval(t);
    };
  }, []);
  const [signingOut, setSigningOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const websiteUrl = process.env.NEXT_PUBLIC_WEBSITE_URL || "https://ekhoneit.com";

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const signOut = async () => {
    setSigningOut(true);
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen">
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-40">
        <SidebarContent user={user} counts={counts} />
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw]">
            <SidebarContent user={user} counts={counts} onNavigate={() => setMobileOpen(false)} />
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 -right-11 h-9 w-9 flex items-center justify-center rounded-md bg-white text-ink cursor-pointer"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 h-16 bg-surface/85 backdrop-blur border-b border-line">
          <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden h-9 w-9 -ml-1 flex items-center justify-center rounded-md text-ink hover:bg-surface-2 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-[13px] text-muted">
              <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
              Changes go live on ekhoneit.com as soon as you save
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <a
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-line text-[13px] font-medium text-ink hover:border-line-strong transition-colors"
              >
                View website <ExternalLink size={14} />
              </a>
              <ThemeToggle />
              <button
                onClick={signOut}
                disabled={signingOut}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md text-[13px] font-medium text-muted hover:text-danger hover:bg-danger/5 cursor-pointer disabled:opacity-50"
              >
                <LogOut size={15} />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
        </header>
        <main className="px-4 sm:px-6 lg:px-8 2xl:px-10 py-6 lg:py-8 w-full max-w-[1680px] mx-auto">{children}</main>
      </div>
    </div>
  );
}
