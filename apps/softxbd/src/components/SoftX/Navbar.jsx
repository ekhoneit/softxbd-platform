"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight, Layers } from "lucide-react";

export default function SoftXNavbar() {
  const [open, setOpen] = useState(false);

  const navLinks = [
    { label: "Live Demos", href: "#demos" },
    { label: "Video Tutorials", href: "#tutorials" },
    { label: "Platform Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center shadow-sm shadow-blue-600/20 group-hover:scale-105 transition-transform">
            <Layers size={18} strokeWidth={2.4} />
          </div>
          <div className="leading-none">
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              Soft<span className="text-blue-600">X</span>BD
            </span>
            <span className="block text-[10px] font-semibold tracking-wider text-slate-400 uppercase mt-0.5">
              softx.bd
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-3">
          <a
            href={process.env.NEXT_PUBLIC_VOLTGEAR_ADMIN_URL || "https://demogear-admin.softx.bd"}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-blue-700 hover:bg-blue-50/80 transition-colors"
          >
            Admin Demo
          </a>
          <a
            href={process.env.NEXT_PUBLIC_VOLTGEAR_FRONTEND_URL || "https://demogear.softx.bd"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm shadow-blue-600/20 transition-all active:scale-95"
          >
            <span>Launch Store Demo</span>
            <ArrowUpRight size={14} />
          </a>
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          aria-label="Toggle Menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block text-sm font-semibold text-slate-700 py-1.5"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2 flex flex-col gap-2">
            <Link
              href="/frontend-demo/gadget-gear"
              onClick={() => setOpen(false)}
              className="w-full text-center py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
            >
              Frontend Demo (Gadget & Gear)
            </Link>
            <Link
              href="/admin-demo/gadget-gear"
              onClick={() => setOpen(false)}
              className="w-full text-center py-2.5 rounded-xl border border-slate-200 text-slate-800 text-xs font-bold"
            >
              Admin Panel Demo
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
