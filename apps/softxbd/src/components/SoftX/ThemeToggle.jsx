"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle({ className = "" }) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("sx-theme", next ? "dark" : "light");
    } catch {}
  };
  return (
    <button
      type="button"
      onClick={toggle}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-line text-muted hover:text-ink hover:border-ink/30 transition-colors cursor-pointer ${className}`}
      aria-label={dark ? "লাইট মোড" : "ডার্ক মোড"}
      title={dark ? "লাইট মোড" : "ডার্ক মোড"}
    >
      {dark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}
