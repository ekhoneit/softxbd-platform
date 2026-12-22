"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, X, Send, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const KEY = "sx-chat";
const POLL_MS = 3000;

const timeOf = (d) => new Date(d).toLocaleTimeString("bn-BD", { hour: "numeric", minute: "2-digit" });

/** Live chat with the EkhoneIT team. Messages go to an agent in the admin panel. */
export default function ChatWidget() {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const user = session?.user || null;
  const [open, setOpen] = useState(false);
  const [chat, setChat] = useState(null); // { id, token }
  const [messages, setMessages] = useState([]);
  const [agentName, setAgentName] = useState(null);
  const [status, setStatus] = useState("open");
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [unread, setUnread] = useState(0);
  const lastId = useRef(0);
  const listRef = useRef(null);

  // signed-in clients: no need to type name and phone
  useEffect(() => {
    if (user) setForm((f) => ({ ...f, name: f.name || user.name || "", phone: f.phone || user.phone || "" }));
  }, [user]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved?.id && saved?.token) setChat(saved);
    } catch {}
  }, []);

  const poll = useCallback(async () => {
    if (!chat) return;
    try {
      const res = await fetch(`/api/chat/${chat.id}?token=${encodeURIComponent(chat.token)}&after=${lastId.current}`, { cache: "no-store" });
      if (res.status === 404) {
        localStorage.removeItem(KEY);
        setChat(null);
        setMessages([]);
        lastId.current = 0;
        return;
      }
      const { data } = await res.json();
      setAgentName(data.agentName);
      setStatus(data.status);
      if (data.messages.length) {
        lastId.current = Math.max(lastId.current, data.messages[data.messages.length - 1].id);
        // merge by id: a message can arrive both from polling and from our own send
        setMessages((m) => {
          const seen = new Set(m.map((x) => x.id));
          return [...m, ...data.messages.filter((x) => !seen.has(x.id))];
        });
        if (!open) setUnread((u) => u + data.messages.filter((x) => x.sender === "agent").length);
      }
    } catch {}
  }, [chat, open]);

  // poll while open; slowly in the background so the badge shows new replies
  useEffect(() => {
    if (!chat) return;
    poll();
    const t = setInterval(poll, open ? POLL_MS : 20000);
    return () => clearInterval(t);
  }, [chat, open, poll]);

  useEffect(() => {
    if (open) setUnread(0);
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  // hide on the old in-site demo pages
  if (pathname?.startsWith("/frontend-demo") || pathname?.startsWith("/admin-demo")) return null;

  const start = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || !form.message.trim()) return setError("নাম আর মেসেজ লিখুন");
    setSending(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "চ্যাট শুরু করা যায়নি");
      const c = { id: json.data.id, token: json.data.token };
      localStorage.setItem(KEY, JSON.stringify(c));
      lastId.current = 0;
      setMessages([]);
      setChat(c);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const send = async (e) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || !chat) return;
    setText("");
    const temp = { id: `t${Date.now()}`, sender: "visitor", authorName: form.name, body, createdAt: new Date().toISOString(), pending: true };
    setMessages((m) => [...m, temp]);
    try {
      const res = await fetch(`/api/chat/${chat.id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: chat.token, message: body }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message);
      lastId.current = Math.max(lastId.current, json.data.id);
      setMessages((m) => (m.some((x) => x.id === json.data.id) ? m.filter((x) => x.id !== temp.id) : m.map((x) => (x.id === temp.id ? json.data : x))));
    } catch {
      setMessages((m) => m.map((x) => (x.id === temp.id ? { ...x, failed: true, pending: false } : x)));
    }
  };

  const newChat = () => {
    localStorage.removeItem(KEY);
    setChat(null);
    setMessages([]);
    setStatus("open");
    lastId.current = 0;
    setForm((f) => ({ ...f, message: "" }));
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[60] font-sans">
      {open && (
        <div className="mb-3 w-[calc(100vw-2rem)] sm:w-[370px] h-[min(560px,calc(100vh-7rem))] flex flex-col rounded-[8px] border border-line bg-surface shadow-[0_24px_60px_-20px_rgba(13,21,38,0.45)] overflow-hidden" role="dialog" aria-label="লাইভ চ্যাট">
          <div className="px-4 py-3 bg-deep text-white flex items-center gap-3">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
              <MessageCircle size={18} />
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-deep" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-semibold leading-tight">EkhoneIT সাপোর্ট</p>
              <p className="text-[12.5px] text-white/60 truncate">{agentName ? `${agentName} আপনার সাথে আছেন` : "সাধারণত কয়েক মিনিটে উত্তর দিই"}</p>
            </div>
            <button onClick={() => setOpen(false)} className="h-8 w-8 flex items-center justify-center rounded text-white/70 hover:text-white hover:bg-white/10 cursor-pointer" aria-label="চ্যাট বন্ধ করুন">
              <X size={18} />
            </button>
          </div>

          {!chat ? (
            <form onSubmit={start} className="flex-1 overflow-y-auto p-4 space-y-3">
              <p className="text-[15px] text-ink">আসসালামু আলাইকুম! কীভাবে সাহায্য করতে পারি?</p>
              {!user && (
                <>
                  <input className="w-full h-11 px-3 rounded-[4px] border border-line bg-page text-[15px] text-ink focus:outline-none focus:border-brand" placeholder="আপনার নাম" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  <input className="w-full h-11 px-3 rounded-[4px] border border-line bg-page text-[15px] text-ink focus:outline-none focus:border-brand" placeholder="ফোন নম্বর (ঐচ্ছিক)" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </>
              )}
              <textarea className="w-full min-h-[110px] px-3 py-2.5 rounded-[4px] border border-line bg-page text-[15px] text-ink focus:outline-none focus:border-brand resize-none" placeholder="আপনার প্রশ্ন লিখুন..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              {error && <p className="text-[14px] text-red-500">{error}</p>}
              <button type="submit" disabled={sending} className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-[4px] bg-brand hover:bg-brand-dark text-white text-[15px] font-medium cursor-pointer disabled:opacity-60">
                {sending ? <Loader2 size={17} className="animate-spin" /> : <Send size={16} />} চ্যাট শুরু করুন
              </button>
            </form>
          ) : (
            <>
              <div ref={listRef} className="flex-1 overflow-y-auto px-3 py-4 space-y-2 bg-mist">
                {messages.map((m) =>
                  m.sender === "system" ? (
                    <p key={m.id} className="text-center text-[12.5px] text-muted px-4">{m.body}</p>
                  ) : (
                    <div key={m.id} className={`flex ${m.sender === "visitor" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[82%] rounded-[8px] px-3 py-2 text-[15px] leading-relaxed whitespace-pre-wrap break-words ${m.sender === "visitor" ? "bg-brand text-white rounded-br-[2px]" : "bg-surface border border-line text-ink rounded-bl-[2px]"}`}>
                        {m.sender === "agent" && <p className="text-[12px] font-medium text-brand mb-0.5">{m.authorName}</p>}
                        {m.body}
                        <p className={`mt-0.5 text-[11px] ${m.sender === "visitor" ? "text-white/70" : "text-muted"}`}>
                          {m.failed ? "পাঠানো যায়নি" : m.pending ? "পাঠানো হচ্ছে..." : timeOf(m.createdAt)}
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>
              {status === "closed" ? (
                <div className="p-4 border-t border-line bg-surface text-center">
                  <p className="text-[14.5px] text-ink font-medium">চ্যাট শেষ হয়েছে</p>
                  <p className="mt-0.5 text-[13px] text-muted">আরও কিছু জানার থাকলে নতুন চ্যাট শুরু করুন।</p>
                  <button type="button" onClick={newChat} className="mt-3 h-10 px-4 rounded-[4px] bg-brand hover:bg-brand-dark text-white text-[14.5px] font-medium cursor-pointer">
                    নতুন চ্যাট শুরু করুন
                  </button>
                </div>
              ) : (
                <>
              <form onSubmit={send} className="p-2.5 border-t border-line flex gap-2 bg-surface">
                <input className="flex-1 h-11 px-3 rounded-[4px] border border-line bg-page text-[15px] text-ink focus:outline-none focus:border-brand" placeholder="মেসেজ লিখুন..." value={text} onChange={(e) => setText(e.target.value)} aria-label="মেসেজ" />
                <button type="submit" disabled={!text.trim()} className="h-11 w-11 shrink-0 inline-flex items-center justify-center rounded-[4px] bg-brand hover:bg-brand-dark text-white cursor-pointer disabled:opacity-50" aria-label="পাঠান">
                  <Send size={17} />
                </button>
              </form>
              <button type="button" onClick={newChat} className="py-1.5 text-[12.5px] text-muted hover:text-ink border-t border-line bg-surface cursor-pointer">
                নতুন চ্যাট শুরু করুন
              </button>
                </>
              )}
            </>
          )}
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className="ml-auto relative flex h-14 w-14 items-center justify-center rounded-full bg-brand hover:bg-brand-dark text-white shadow-[0_12px_30px_-8px_rgba(10,85,245,0.6)] cursor-pointer transition-colors"
        aria-label={open ? "চ্যাট বন্ধ করুন" : "লাইভ চ্যাট"}
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
        {unread > 0 && !open && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-red-500 text-[12px] font-semibold flex items-center justify-center">{unread}</span>
        )}
      </button>
    </div>
  );
}
