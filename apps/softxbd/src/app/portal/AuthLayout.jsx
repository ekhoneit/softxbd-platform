import Link from "next/link";
import Image from "next/image";
import ThemeToggle from "@/components/SoftX/ThemeToggle";

// Two-column page for login and sign-up
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="sx-site min-h-screen grid lg:grid-cols-[1fr_1.1fr] bg-page text-ink">
      <aside className="relative hidden lg:flex flex-col justify-between bg-deep text-white p-12 overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "44px 44px", maskImage: "radial-gradient(ellipse at 30% 40%, black 15%, transparent 70%)", WebkitMaskImage: "radial-gradient(ellipse at 30% 40%, black 15%, transparent 70%)" }} />
        <Link href="/" className="relative inline-flex"><Image src="/softx-logo.png" alt="SoftX" width={140} height={40} className="h-9 w-auto object-contain invert hue-rotate-180" /></Link>
        <div className="relative max-w-md">
          <p className="text-[14px] font-medium text-accent">ক্লায়েন্ট পোর্টাল</p>
          <h2 className="mt-3 text-[34px] leading-[1.3] font-semibold">আপনার অর্ডার, পেমেন্ট আর সাপোর্ট, সব এক জায়গায়।</h2>
          <ul className="mt-8 space-y-3 text-[16px] text-white/70">
            <li>· কোন অর্ডার কবে দিয়েছেন, কত টাকা, কাজ কোথায় আছে</li>
            <li>· কত টাকা দিয়েছেন আর কত বাকি</li>
            <li>· সাপোর্ট টিকিট আর লাইভ চ্যাট</li>
          </ul>
        </div>
        <p className="relative text-[13px] text-white/40">softx.bd</p>
      </aside>
      <section className="flex flex-col">
        <div className="flex items-center justify-between p-5">
          <Link href="/" className="lg:hidden"><Image src="/softx-logo.png" alt="SoftX" width={120} height={34} className="h-8 w-auto object-contain dark:invert dark:hue-rotate-180" /></Link>
          <span className="hidden lg:block" />
          <ThemeToggle />
        </div>
        <div className="flex-1 flex items-center justify-center px-5 pb-16">
          <div className="w-full max-w-[440px]">
            <h1 className="text-[28px] font-semibold text-ink">{title}</h1>
            {subtitle && <p className="mt-1.5 mb-7 text-[16px] text-muted">{subtitle}</p>}
            {children}
          </div>
        </div>
      </section>
    </div>
  );
}
