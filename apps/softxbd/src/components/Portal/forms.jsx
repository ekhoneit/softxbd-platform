"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Send, Check } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { taka } from "@/lib/portal-status";

const INPUT =
  "w-full h-11 px-3.5 rounded-[4px] border border-line bg-page text-[15px] text-ink placeholder:text-muted/60 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
const BTN = "inline-flex items-center justify-center gap-2 h-11 px-5 rounded-[4px] bg-brand hover:bg-brand-dark text-white text-[15px] font-medium cursor-pointer disabled:opacity-60";

async function post(url, body) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || "কিছু একটা সমস্যা হয়েছে");
  return json;
}

/** Place an order: pick a plan or describe a custom job. */
export function OrderForm({ plans, defaultPlan, uid }) {
  const router = useRouter();
  const [planId, setPlanId] = useState(defaultPlan ? String(defaultPlan) : plans[0] ? String(plans[0].id) : "custom");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const custom = planId === "custom";

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await post("/api/portal/orders", custom ? { title, note } : { planId: Number(planId), note });
      toast.success("অর্ডার নেওয়া হয়েছে। আমরা শিগগিরই যোগাযোগ করব।");
      router.push(`/portal/${uid}/orders/${data.id}`);
      router.refresh();
    } catch (err) {
      toast.error(err.message);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((p) => (
          <label key={p.id} className={`cursor-pointer rounded-[6px] border p-4 transition-colors ${planId === String(p.id) ? "border-brand bg-brand-soft/60" : "border-line bg-surface hover:border-ink/30"}`}>
            <input type="radio" name="plan" value={p.id} checked={planId === String(p.id)} onChange={(e) => setPlanId(e.target.value)} className="sr-only" />
            <span className="flex items-center justify-between gap-2">
              <span className="text-[16px] font-semibold text-ink">{p.name}</span>
              {planId === String(p.id) && <Check size={17} className="text-brand" />}
            </span>
            <span className="block mt-1 text-[18px] font-semibold text-ink">{p.price}</span>
            {p.period && <span className="block text-[13px] text-muted">{p.period}</span>}
          </label>
        ))}
        <label className={`cursor-pointer rounded-[6px] border p-4 transition-colors ${custom ? "border-brand bg-brand-soft/60" : "border-line bg-surface hover:border-ink/30"}`}>
          <input type="radio" name="plan" value="custom" checked={custom} onChange={(e) => setPlanId(e.target.value)} className="sr-only" />
          <span className="text-[16px] font-semibold text-ink">অন্য কিছু</span>
          <span className="block mt-1 text-[14px] text-muted">নিজের মতো কাজের কথা লিখুন</span>
        </label>
      </div>
      {custom && (
        <label className="block">
          <span className="block mb-1.5 text-[14px] font-medium text-ink">কী বানাতে চান? *</span>
          <input className={INPUT} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="যেমন: ল্যান্ডিং পেজ, অ্যাপ, নতুন ফিচার" />
        </label>
      )}
      <label className="block">
        <span className="block mb-1.5 text-[14px] font-medium text-ink">বিস্তারিত (ঐচ্ছিক)</span>
        <textarea className={`${INPUT} h-auto min-h-[100px] py-2.5`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="ডোমেইন, প্রোডাক্টের সংখ্যা, কবে চালু করতে চান..." />
      </label>
      <button type="submit" disabled={loading || (custom && !title.trim())} className={BTN}>
        {loading && <Loader2 size={17} className="animate-spin" />} অর্ডার দিন
      </button>
    </form>
  );
}

/** Open a support ticket. */
export function TicketForm({ uid, orders = [] }) {
  const router = useRouter();
  const [form, setForm] = useState({ subject: "", message: "", orderId: "", priority: "normal" });
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await post("/api/portal/tickets", form);
      toast.success("টিকিট খোলা হয়েছে");
      router.push(`/portal/${uid}/support/${data.id}`);
      router.refresh();
    } catch (err) {
      toast.error(err.message);
      setLoading(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-4 p-5">
      <label className="block">
        <span className="block mb-1.5 text-[14px] font-medium text-ink">বিষয় *</span>
        <input className={INPUT} value={form.subject} onChange={set("subject")} placeholder="যেমন: অর্ডার স্ট্যাটাস, ওয়েবসাইটে সমস্যা" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        {orders.length > 0 && (
          <label className="block">
            <span className="block mb-1.5 text-[14px] font-medium text-ink">কোন অর্ডার নিয়ে? (ঐচ্ছিক)</span>
            <select className={`${INPUT} cursor-pointer`} value={form.orderId} onChange={set("orderId")}>
              <option value="">কোনো নির্দিষ্ট অর্ডার না</option>
              {orders.map((o) => (
                <option key={o.id} value={o.id}>#{o.number} · {o.title}</option>
              ))}
            </select>
          </label>
        )}
        <label className="block">
          <span className="block mb-1.5 text-[14px] font-medium text-ink">জরুরি?</span>
          <select className={`${INPUT} cursor-pointer`} value={form.priority} onChange={set("priority")}>
            <option value="normal">সাধারণ</option>
            <option value="high">জরুরি</option>
          </select>
        </label>
      </div>
      <label className="block">
        <span className="block mb-1.5 text-[14px] font-medium text-ink">বিস্তারিত *</span>
        <textarea className={`${INPUT} h-auto min-h-[130px] py-2.5`} value={form.message} onChange={set("message")} />
      </label>
      <button type="submit" disabled={loading || !form.subject.trim() || !form.message.trim()} className={BTN}>
        {loading && <Loader2 size={17} className="animate-spin" />} টিকিট খুলুন
      </button>
    </form>
  );
}

const when = (d) => new Date(d).toLocaleString("bn-BD", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** Ticket conversation; checks for replies every 10 seconds. */
export function TicketThread({ ticket: initialTicket, messages: initialMessages }) {
  const [ticket, setTicket] = useState(initialTicket);
  const [messages, setMessages] = useState(initialMessages);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    const t = setInterval(async () => {
      const res = await fetch(`/api/portal/tickets/${ticket.id}`, { cache: "no-store" }).catch(() => null);
      if (!res?.ok) return;
      const { data } = await res.json();
      setTicket(data.ticket);
      setMessages(data.messages);
    }, 10000);
    return () => clearInterval(t);
  }, [ticket.id]);

  useEffect(() => {
    // block body: scrollIntoView returns a Promise in new browsers, which must not be returned to React
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      const { data } = await post(`/api/portal/tickets/${ticket.id}`, { message: text });
      setMessages((m) => [...m, data]);
      setTicket((t) => ({ ...t, status: "open" }));
      setText("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  const setStatus = async (action) => {
    try {
      const { data } = await post(`/api/portal/tickets/${ticket.id}`, { action });
      setTicket(data);
      toast.success(action === "close" ? "টিকিট বন্ধ করা হয়েছে" : "টিকিট আবার খোলা হয়েছে");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <ol className="space-y-3 p-5">
        {messages.map((m) => (
          <li key={m.id} className={`rounded-[6px] border p-4 ${m.fromAgent ? "border-brand/25 bg-brand-soft/40" : "border-line bg-surface"}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[15px] font-semibold text-ink">
                {m.authorName} {m.fromAgent && <span className="ml-1 text-[12.5px] font-medium text-brand">EkhoneIT টিম</span>}
              </p>
              <span className="text-[13px] text-muted">{when(m.createdAt)}</span>
            </div>
            <p className="mt-2 text-[15.5px] text-ink/90 leading-relaxed whitespace-pre-wrap break-words">{m.body}</p>
          </li>
        ))}
        <li ref={endRef} />
      </ol>
      {ticket.status === "closed" ? (
        <div className="border-t border-line p-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[15px] text-muted">এই টিকিট বন্ধ। আরও কিছু জানার থাকলে আবার খুলুন।</p>
          <button onClick={() => setStatus("reopen")} className="h-10 px-4 rounded-[4px] border border-line text-[15px] text-ink hover:border-ink/40 cursor-pointer">আবার খুলুন</button>
        </div>
      ) : (
        <form onSubmit={send} className="border-t border-line p-5 space-y-3">
          <textarea className={`${INPUT} h-auto min-h-[100px] py-2.5`} value={text} onChange={(e) => setText(e.target.value)} placeholder="উত্তর লিখুন..." aria-label="উত্তর" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => setStatus("close")} className="text-[14px] text-muted hover:text-ink cursor-pointer">সমস্যার সমাধান হয়েছে, টিকিট বন্ধ করুন</button>
            <button type="submit" disabled={sending || !text.trim()} className={BTN}>
              {sending ? <Loader2 size={17} className="animate-spin" /> : <Send size={16} />} পাঠান
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/** Profile: name, phone, business; and password change. */
export function ProfileForm({ user }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: user.name || "", phone: user.phone || "", company: user.company || "" });
  const [pw, setPw] = useState({ current: "", next: "" });
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await authClient.updateUser({ name: form.name.trim(), phone: form.phone.trim(), company: form.company.trim() });
    setSaving(false);
    if (error) return toast.error(error.message || "সেভ করা যায়নি");
    toast.success("প্রোফাইল সেভ হয়েছে");
    router.refresh();
  };

  const changePw = async (e) => {
    e.preventDefault();
    if (pw.next.length < 8) return toast.error("নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে");
    setSavingPw(true);
    const { error } = await authClient.changePassword({ currentPassword: pw.current, newPassword: pw.next, revokeOtherSessions: true });
    setSavingPw(false);
    if (error) return toast.error(error.status === 400 ? "বর্তমান পাসওয়ার্ড ভুল" : error.message || "পাসওয়ার্ড বদলানো যায়নি");
    setPw({ current: "", next: "" });
    toast.success("পাসওয়ার্ড বদলানো হয়েছে");
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2 items-start">
      <form onSubmit={save} className="rounded-[6px] border border-line bg-surface p-5 space-y-4">
        <h2 className="text-[17px] font-semibold text-ink">প্রোফাইল</h2>
        <label className="block"><span className="block mb-1.5 text-[14px] font-medium text-ink">নাম</span><input className={INPUT} value={form.name} onChange={set("name")} /></label>
        <label className="block"><span className="block mb-1.5 text-[14px] font-medium text-ink">ফোন নম্বর</span><input className={INPUT} value={form.phone} onChange={set("phone")} inputMode="tel" /></label>
        <label className="block"><span className="block mb-1.5 text-[14px] font-medium text-ink">ব্যবসার নাম</span><input className={INPUT} value={form.company} onChange={set("company")} /></label>
        <label className="block"><span className="block mb-1.5 text-[14px] font-medium text-ink">ইমেইল</span><input className={`${INPUT} opacity-70`} value={user.email} disabled /></label>
        <button type="submit" disabled={saving || !form.name.trim()} className={BTN}>{saving && <Loader2 size={17} className="animate-spin" />} সেভ করুন</button>
      </form>
      <form onSubmit={changePw} className="rounded-[6px] border border-line bg-surface p-5 space-y-4">
        <h2 className="text-[17px] font-semibold text-ink">পাসওয়ার্ড বদলান</h2>
        <label className="block"><span className="block mb-1.5 text-[14px] font-medium text-ink">বর্তমান পাসওয়ার্ড</span><input className={INPUT} type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></label>
        <label className="block"><span className="block mb-1.5 text-[14px] font-medium text-ink">নতুন পাসওয়ার্ড</span><input className={INPUT} type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} placeholder="কমপক্ষে ৮ অক্ষর" /></label>
        <button type="submit" disabled={savingPw || !pw.current || !pw.next} className={BTN}>{savingPw && <Loader2 size={17} className="animate-spin" />} পাসওয়ার্ড বদলান</button>
      </form>
    </div>
  );
}

export { taka };
