"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight, UserRound } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import Logo from "@/components/SoftX/Logo";

const NAV = [
  { label: "লাইভ ডেমো", href: "#demos" },
  { label: "আমাদের কাজ", href: "#works" },
  { label: "কেন EkhoneIT", href: "#why" },
  { label: "ফিচার", href: "#features" },
  { label: "টিউটোরিয়াল", href: "#tutorials" },
  { label: "প্রাইস", href: "#pricing" },
  { label: "যোগাযোগ", href: "#contact" },
];

export default function SoftXNavbar({ storefrontUrl, adminUrl }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 bg-page/90 backdrop-blur border-b border-line">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center shrink-0" aria-label="EkhoneIT">
          <Logo className="h-11" priority />
        </Link>

        <nav className="hidden lg:flex items-center gap-4 xl:gap-6" aria-label="মূল মেনু">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} className="text-[14px] xl:text-[15px] text-muted hover:text-ink transition-colors whitespace-nowrap">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5 xl:gap-3 shrink-0">
          <ThemeToggle />
          <Link href="/portal" aria-label="লগইন" className="inline-flex items-center gap-1.5 h-10 px-2.5 xl:px-3 rounded-[4px] border border-line text-[15px] font-medium text-ink hover:border-ink/30 transition-colors whitespace-nowrap">
            <UserRound size={16} /> <span className="hidden xl:inline">লগইন</span>
          </Link>
          {adminUrl && (
            <a href={adminUrl} target="_blank" rel="noopener noreferrer" className="hidden xl:inline text-[15px] font-medium text-ink hover:text-brand transition-colors px-1 whitespace-nowrap">
              অ্যাডমিন ডেমো
            </a>
          )}
          {storefrontUrl && (
            <a
              href={storefrontUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-10 px-3.5 xl:px-4 rounded-[4px] bg-brand hover:bg-brand-dark text-white text-[15px] font-medium transition-colors whitespace-nowrap"
            >
              লাইভ স্টোর <ArrowUpRight size={16} />
            </a>
          )}
        </div>

        <div className="flex lg:hidden items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setOpen(!open)}
            className="h-10 w-10 flex items-center justify-center rounded-[4px] text-ink hover:bg-mist cursor-pointer"
            aria-label={open ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-line bg-page px-5 pb-5">
          <nav className="flex flex-col" aria-label="মোবাইল মেনু">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setOpen(false)} className="py-3 text-[16px] text-ink border-b border-line">
                {item.label}
              </a>
            ))}
          </nav>
          <Link href="/portal" onClick={() => setOpen(false)} className="mt-4 h-11 flex items-center justify-center gap-2 rounded-[4px] border border-line text-ink text-[15px] font-medium">
            <UserRound size={16} /> লগইন / অ্যাকাউন্ট খুলুন
          </Link>
          <div className="pt-3 grid grid-cols-2 gap-3">
            {storefrontUrl && (
              <a href={storefrontUrl} target="_blank" rel="noopener noreferrer" className="h-11 flex items-center justify-center rounded-[4px] bg-brand text-white text-[15px] font-medium">
                লাইভ স্টোর
              </a>
            )}
            {adminUrl && (
              <a href={adminUrl} target="_blank" rel="noopener noreferrer" className="h-11 flex items-center justify-center rounded-[4px] border border-line text-ink text-[15px] font-medium">
                অ্যাডমিন ডেমো
              </a>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
