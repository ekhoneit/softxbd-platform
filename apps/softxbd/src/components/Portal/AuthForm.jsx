"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const INPUT =
  "w-full h-12 px-3.5 rounded-[4px] border border-line bg-page text-[16px] text-ink placeholder:text-muted/60 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

/** Login and sign-up for clients. No email verification: the account works at once. */
export default function AuthForm({ mode, plan }) {
  const router = useRouter();
  const signup = mode === "signup";
  const [form, setForm] = useState({ name: "", phone: "", company: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const qs = plan ? `?plan=${encodeURIComponent(plan)}` : "";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (signup) {
      if (!form.name.trim()) return setError("আপনার নাম লিখুন");
      if (form.phone.replace(/[^\d০-৯]/g, "").length < 10) return setError("সঠিক ফোন নম্বর দিন");
      if (form.password.length < 8) return setError("পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে");
    }
    setLoading(true);
    const res = signup
      ? await authClient.signUp.email({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          phone: form.phone.trim(),
          company: form.company.trim() || undefined,
        })
      : await authClient.signIn.email({ email: form.email.trim().toLowerCase(), password: form.password, rememberMe: true });
    if (res.error) {
      setLoading(false);
      const code = res.error.code || "";
      setError(
        res.error.status === 429
          ? "অনেকবার চেষ্টা করেছেন। এক মিনিট পরে আবার চেষ্টা করুন।"
          : code.includes("USER_ALREADY_EXISTS")
            ? "এই ইমেইলে আগেই অ্যাকাউন্ট আছে। লগইন করুন।"
            : code.includes("INVALID_EMAIL") && !code.includes("PASSWORD")
              ? "ইমেইল ঠিকানাটি সঠিক নয়।"
              : signup
                ? `অ্যাকাউন্ট খোলা যায়নি (${res.error.status || "নেটওয়ার্ক"})। আবার চেষ্টা করুন বা চ্যাটে জানান।`
                : "ইমেইল বা পাসওয়ার্ড ভুল।"
      );
      return;
    }
    const id = res.data?.user?.id;
    router.replace(id ? `/portal/${id}${plan ? `/orders?plan=${encodeURIComponent(plan)}` : ""}` : "/portal");
    router.refresh();
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {signup && (
        <>
          <label className="block">
            <span className="block mb-1.5 text-[14px] font-medium text-ink">আপনার নাম *</span>
            <input className={INPUT} value={form.name} onChange={set("name")} autoComplete="name" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="block mb-1.5 text-[14px] font-medium text-ink">ফোন নম্বর *</span>
              <input className={INPUT} value={form.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" />
            </label>
            <label className="block">
              <span className="block mb-1.5 text-[14px] font-medium text-ink">ব্যবসার নাম</span>
              <input className={INPUT} value={form.company} onChange={set("company")} autoComplete="organization" />
            </label>
          </div>
        </>
      )}
      <label className="block">
        <span className="block mb-1.5 text-[14px] font-medium text-ink">ইমেইল *</span>
        <input className={INPUT} type="email" value={form.email} onChange={set("email")} autoComplete="email" />
      </label>
      <label className="block">
        <span className="block mb-1.5 text-[14px] font-medium text-ink">পাসওয়ার্ড *</span>
        <span className="relative block">
          <input className={`${INPUT} pr-11`} type={show ? "text" : "password"} value={form.password} onChange={set("password")} autoComplete={signup ? "new-password" : "current-password"} placeholder={signup ? "কমপক্ষে ৮ অক্ষর" : ""} />
          <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-1.5 top-1.5 h-9 w-9 flex items-center justify-center text-muted hover:text-ink cursor-pointer" aria-label={show ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}>
            {show ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </span>
      </label>
      {error && <p role="alert" className="rounded-[4px] border border-red-500/25 bg-red-500/10 px-3 py-2 text-[14px] text-red-600 dark:text-red-400">{error}</p>}
      <button type="submit" disabled={loading} className="w-full h-12 inline-flex items-center justify-center gap-2 rounded-[4px] bg-brand hover:bg-brand-dark text-white text-[16px] font-medium cursor-pointer disabled:opacity-60">
        {loading ? <Loader2 size={18} className="animate-spin" /> : null}
        {signup ? "অ্যাকাউন্ট খুলুন" : "লগইন"}
        {!loading && <ArrowRight size={18} />}
      </button>
      <p className="text-center text-[15px] text-muted">
        {signup ? "আগেই অ্যাকাউন্ট আছে? " : "নতুন ক্লায়েন্ট? "}
        <Link href={`/portal/${signup ? "login" : "signup"}${qs}`} className="text-brand font-medium hover:underline">
          {signup ? "লগইন করুন" : "অ্যাকাউন্ট খুলুন"}
        </Link>
      </p>
    </form>
  );
}
