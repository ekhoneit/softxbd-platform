"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Package, LifeBuoy, UserRound, LogOut, Home } from "lucide-react";
import ThemeToggle from "@/components/SoftX/ThemeToggle";
import { authClient } from "@/lib/auth-client";

export default function PortalShell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const base = `/portal/${user.id}`;
  const nav = [
    { href: base, label: "ওভারভিউ", icon: LayoutDashboard, exact: true },
    { href: `${base}/orders`, label: "অর্ডার", icon: Package },
    { href: `${base}/support`, label: "সাপোর্ট", icon: LifeBuoy },
    { href: `${base}/profile`, label: "প্রোফাইল", icon: UserRound },
  ];
  const active = (n) => (n.exact ? pathname === n.href : pathname.startsWith(n.href));

  const logout = async () => {
    await authClient.signOut();
    router.replace("/portal/login");
    router.refresh();
  };

  return (
    <div className="sx-site min-h-screen bg-mist text-ink">
      <header className="sticky top-0 z-40 bg-page/90 backdrop-blur border-b border-line">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center gap-4">
          <Link href="/" className="shrink-0" aria-label="softx.bd">
            <Image src="/softx-logo.png" alt="SoftX" width={130} height={36} className="h-8 w-auto object-contain dark:invert dark:hue-rotate-180" />
          </Link>
          <span className="hidden sm:inline text-[14px] text-muted border-l border-line pl-4">ক্লায়েন্ট পোর্টাল</span>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/" className="hidden sm:inline-flex h-10 px-3 items-center gap-1.5 rounded-[4px] text-[14px] text-muted hover:text-ink" title="ওয়েবসাইট">
              <Home size={16} /> ওয়েবসাইট
            </Link>
            <ThemeToggle />
            <button onClick={logout} className="h-10 px-3 inline-flex items-center gap-1.5 rounded-[4px] text-[14px] text-muted hover:text-red-500 cursor-pointer">
              <LogOut size={16} /> <span className="hidden sm:inline">লগআউট</span>
            </button>
          </div>
        </div>
        <nav className="max-w-[1200px] mx-auto px-4 sm:px-8 flex gap-1 overflow-x-auto" aria-label="পোর্টাল">
          {nav.map((n) => {
            const Icon = n.icon;
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`shrink-0 inline-flex items-center gap-2 h-11 px-3 border-b-2 text-[15px] transition-colors ${
                  active(n) ? "border-brand text-ink font-medium" : "border-transparent text-muted hover:text-ink"
                }`}
              >
                <Icon size={16} /> {n.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8">{children}</main>
    </div>
  );
}
