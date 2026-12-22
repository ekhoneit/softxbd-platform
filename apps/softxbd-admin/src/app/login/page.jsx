import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import LoginForm from "./LoginForm";
import ThemeToggle from "@/components/ThemeToggle";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }) {
  const session = await getSession().catch(() => null);
  const { next, error } = await searchParams;
  const target = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/";
  if (session?.user && ["admin", "editor"].includes(session.user.role)) redirect(target);

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <section className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#070b14] text-white p-12">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.5]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
            maskImage: "radial-gradient(ellipse at 30% 40%, black 20%, transparent 75%)",
            WebkitMaskImage: "radial-gradient(ellipse at 30% 40%, black 20%, transparent 75%)",
          }}
        />
        <div className="relative flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-white">
            <Image src="/softx-favicon.png" alt="" width={24} height={24} className="h-6 w-6 object-contain" />
          </span>
          <div className="leading-tight">
            <p className="text-[16px] font-semibold">EkhoneIT</p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-white/45">Admin console</p>
          </div>
        </div>

        <div className="relative max-w-md">
          <p className="font-mono text-[12px] text-[#7fa6ff]">admin.ekhoneit.com</p>
          <h1 className="mt-4 text-[38px] leading-[1.12] font-semibold tracking-[-0.01em]">
            ekhoneit.com-র সবকিছু এক জায়গা থেকে চালান।
          </h1>
          <p className="mt-4 text-[16px] text-white/60 leading-relaxed">
            লেখা, প্রাইস, ডেমো স্টোর, ভিডিও টিউটোরিয়াল আর রিভিউ। সেভ করলেই ওয়েবসাইটে দেখা যায়।
          </p>
          <dl className="mt-10 grid grid-cols-3 border-y border-white/10">
            {[
              ["Content", "Live"],
              ["Auth", "Better Auth"],
              ["Data", "Postgres"],
            ].map(([k, v], i) => (
              <div key={k} className={`py-4 ${i ? "pl-5 border-l border-white/10" : ""}`}>
                <dt className="text-[11px] uppercase tracking-[0.14em] text-white/40">{k}</dt>
                <dd className="mt-1 text-[14px] font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="relative text-[13px] text-white/35">© {new Date().getFullYear()} EkhoneIT</p>
      </section>

      {/* Form */}
      <section className="relative flex flex-col bg-surface">
        <div className="flex justify-end p-5">
          <ThemeToggle />
        </div>
        <div className="flex-1 flex items-center justify-center px-5 pb-16">
          <div className="w-full max-w-[380px]">
            <div className="lg:hidden mb-8 flex items-center gap-3">
              <Image src="/softx-favicon.png" alt="" width={32} height={32} className="h-8 w-8 object-contain" />
              <p className="text-[16px] font-semibold text-ink">EkhoneIT Admin</p>
            </div>
            <h2 className="text-[26px] font-semibold text-ink">Sign in</h2>
            <p className="mt-1 text-[15px] text-muted">Use the email and password your admin gave you.</p>
            {error === "not-staff" && (
              <p role="alert" className="mt-6 rounded-md border border-warning/30 bg-warning/10 px-3 py-2 text-[13px] text-warning">
                This is a client account. Clients sign in at ekhoneit.com/portal.
              </p>
            )}
            <LoginForm next={target} />
          </div>
        </div>
      </section>
    </div>
  );
}
