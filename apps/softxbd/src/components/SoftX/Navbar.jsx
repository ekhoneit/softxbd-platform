"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";

export default function SoftXNavbar() {
  const [open, setOpen] = useState(false);
  const frontendUrl =
    process.env.NEXT_PUBLIC_VOLTGEAR_FRONTEND_URL || "https://demogear.softx.bd";
  const adminUrl =
    process.env.NEXT_PUBLIC_VOLTGEAR_ADMIN_URL || "https://demogear-admin.softx.bd";

  const navLinks = [
    { label: "Live demo", href: "#demos" },
    { label: "Why SoftX", href: "#why" },
    { label: "Tutorials", href: "#tutorials" },
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-line">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center shrink-0">
          <Image
            src="/softx-logo.png"
            alt="SoftX Easy Software Solution"
            width={150}
            height={42}
            className="h-9 w-auto object-contain"
            priority
          />
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Main">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[15px] text-muted hover:text-ink transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-5">
          <a
            href={adminUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[15px] font-medium text-ink hover:text-brand transition-colors"
          >
            Admin demo
          </a>
          <a
            href={frontendUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center h-10 px-4 rounded-[4px] bg-brand hover:bg-brand-dark text-white text-[15px] font-medium transition-colors"
          >
            Open live store
          </a>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 -mr-2 rounded-[4px] text-ink hover:bg-mist"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-line bg-white px-5 pb-5">
          <nav className="flex flex-col" aria-label="Mobile">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="py-3 text-base text-ink border-b border-line"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="pt-4 grid grid-cols-2 gap-3">
            <a
              href={frontendUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 flex items-center justify-center rounded-[4px] bg-brand text-white text-sm font-medium"
            >
              Open live store
            </a>
            <a
              href={adminUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 flex items-center justify-center rounded-[4px] border border-line text-ink text-sm font-medium"
            >
              Admin demo
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
