"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CircleCheck, Loader2 } from "lucide-react";

const API = (process.env.NEXT_PUBLIC_SOFTX_API_URL || "https://admin.ekhoneit.com").replace(/\/$/, "");

const INPUT =
  "w-full h-12 px-3.5 rounded-[4px] bg-white/[0.06] border border-white/15 text-[16px] text-white placeholder:text-white/35 focus:outline-none focus:border-accent focus:bg-white/[0.08] transition-colors";

/** Sends to the admin panel (Leads). Works without JavaScript errors even if the API is down. */
export default function ContactForm({ title, successMessage }) {
  const [form, setForm] = useState({ name: "", phone: "", email: "", business: "", message: "", website: "" });
  const [state, setState] = useState("idle"); // idle | sending | sent
  const [error, setError] = useState("");

  // Pricing buttons link to ?plan=... so the message starts with the chosen plan
  useEffect(() => {
    const plan = new URLSearchParams(window.location.search).get("plan");
    if (plan) setForm((f) => (f.message ? f : { ...f, message: `${plan} প্ল্যান নিয়ে জানতে চাই।\n` }));
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || form.phone.replace(/[^\d০-৯]/g, "").length < 10) {
      setError("নাম আর সঠিক ফোন নম্বর দিন।");
      return;
    }
    if (!API) {
      setError("এই মুহূর্তে মেসেজ পাঠানো যাচ্ছে না। ফোন বা ইমেইলে যোগাযোগ করুন।");
      return;
    }
    setState("sending");
    try {
      const res = await fetch(`${API}/api/public/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, source: "ekhoneit.com" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "মেসেজ পাঠানো যায়নি। আবার চেষ্টা করুন।");
      setState("sent");
    } catch (err) {
      setState("idle");
      setError(err.message === "Failed to fetch" ? "ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।" : err.message);
    }
  };

  if (state === "sent") {
    return (
      <div className="rounded-[6px] border border-white/15 bg-white/[0.04] p-8 text-center" role="status">
        <CircleCheck size={36} className="mx-auto text-accent" />
        <p className="mt-4 text-[20px] font-semibold text-white">{successMessage}</p>
        <button type="button" onClick={() => { setForm({ name: "", phone: "", email: "", business: "", message: "", website: "" }); setState("idle"); }} className="mt-5 text-[15px] text-white/60 hover:text-white underline underline-offset-4 cursor-pointer">
          আরেকটি মেসেজ পাঠান
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-[6px] border border-white/15 bg-white/[0.03] p-5 sm:p-7">
      {title && <p className="text-[18px] font-semibold text-white mb-5">{title}</p>}
      <div className="grid gap-3.5 sm:grid-cols-2">
        <label className="block">
          <span className="block mb-1.5 text-[14px] text-white/70">আপনার নাম *</span>
          <input className={INPUT} value={form.name} onChange={set("name")} autoComplete="name" required />
        </label>
        <label className="block">
          <span className="block mb-1.5 text-[14px] text-white/70">ফোন নম্বর *</span>
          <input className={INPUT} value={form.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" required />
        </label>
        <label className="block">
          <span className="block mb-1.5 text-[14px] text-white/70">ইমেইল</span>
          <input className={INPUT} type="email" value={form.email} onChange={set("email")} autoComplete="email" />
        </label>
        <label className="block">
          <span className="block mb-1.5 text-[14px] text-white/70">ব্র্যান্ড / ব্যবসার নাম</span>
          <input className={INPUT} value={form.business} onChange={set("business")} autoComplete="organization" />
        </label>
        <label className="block sm:col-span-2">
          <span className="block mb-1.5 text-[14px] text-white/70">কী বিক্রি করেন, এখন অর্ডার কীভাবে আসে?</span>
          <textarea className={`${INPUT} h-auto py-3 min-h-[120px] resize-y`} value={form.message} onChange={set("message")} rows={4} />
        </label>
        {/* bots fill this in, people never see it */}
        <input type="text" name="website" value={form.website} onChange={set("website")} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      </div>
      {error && <p role="alert" className="mt-4 text-[15px] text-[#ff9b9b]">{error}</p>}
      <button
        type="submit"
        disabled={state === "sending"}
        className="mt-5 w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 px-6 rounded-[4px] bg-brand hover:bg-brand-dark text-white text-[16px] font-medium transition-colors cursor-pointer disabled:opacity-60"
      >
        {state === "sending" ? <Loader2 size={18} className="animate-spin" /> : null}
        {state === "sending" ? "পাঠানো হচ্ছে..." : "মেসেজ পাঠান"}
        {state !== "sending" && <ArrowRight size={18} />}
      </button>
    </form>
  );
}
