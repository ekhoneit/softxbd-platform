"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Send, MessageCircle, UserRound, Phone, ArrowLeftRight, CircleX, RotateCcw, Hand } from "lucide-react";
import toast from "react-hot-toast";
import { Badge, Button, Card, Select, Toggle, api } from "./ui";

const LIST_MS = 4000;
const THREAD_MS = 3000;
// short form of the chat's unique id, shown so two people with the same name are never mixed up
const chatCode = (id) => `#${String(id).slice(0, 8).toUpperCase()}`;
const time = (d) => new Date(d).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const ago = (d) => {
  const m = Math.round((Date.now() - new Date(d)) / 60000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h}h` : `${Math.round(h / 24)}d`;
};

/** Live chat inbox for agents. New chats are assigned automatically to online agents. */
export default function ChatInbox({ me, agents, initialAvailable }) {
  const [scope, setScope] = useState("mine");
  const [list, setList] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [thread, setThread] = useState({ conversation: null, messages: [], client: null });
  const [text, setText] = useState("");
  const [available, setAvailable] = useState(initialAvailable);
  const lastId = useRef(0);
  const endRef = useRef(null);

  const loadList = useCallback(async () => {
    try {
      const { data } = await api(`/api/admin/chats?scope=${scope}`);
      setList(data);
    } catch {}
  }, [scope]);

  useEffect(() => {
    loadList();
    const t = setInterval(loadList, LIST_MS);
    return () => clearInterval(t);
  }, [loadList]);

  // The chat on screen. Answers that arrive for another chat (after switching) are dropped,
  // and messages are merged by id, so nothing is shown twice or in the wrong chat.
  const activeRef = useRef(null);
  const loading = useRef(false);
  const generation = useRef(0); // bumps on every full reload; older answers are ignored
  const loadThread = useCallback(async (reset = false) => {
    const id = activeId;
    if (!id) return;
    if (loading.current && !reset) return; // a poll is already on its way
    if (reset) generation.current += 1;
    const gen = generation.current;
    loading.current = true;
    try {
      const { data } = await api(`/api/admin/chats/${id}?after=${reset ? 0 : lastId.current}`);
      if (activeRef.current !== id || gen !== generation.current) return;
      setThread((cur) => {
        const base = reset || cur.conversation?.id !== id ? [] : cur.messages;
        const seen = new Set(base.map((m) => m.id));
        const fresh = data.messages.filter((m) => !seen.has(m.id));
        return { conversation: data.conversation, client: data.client, messages: [...base, ...fresh] };
      });
      if (data.messages.length) lastId.current = Math.max(lastId.current, data.messages[data.messages.length - 1].id);
    } catch (e) {
      if (activeRef.current === id) toast.error(e.message);
    } finally {
      if (gen === generation.current) loading.current = false;
    }
  }, [activeId]);

  useEffect(() => {
    activeRef.current = activeId;
    if (!activeId) return;
    lastId.current = 0;
    setThread({ conversation: null, messages: [], client: null });
    loadThread(true);
    const t = setInterval(() => loadThread(false), THREAD_MS);
    return () => clearInterval(t);
  }, [activeId, loadThread]);

  useEffect(() => {
    // block body: scrollIntoView returns a Promise in new browsers, which must not be returned to React
    endRef.current?.scrollIntoView({ block: "end" });
  }, [thread.messages.length]);

  const send = async (e) => {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText("");
    const id = activeId;
    try {
      const { data } = await api(`/api/admin/chats/${id}`, { method: "POST", body: { message: body } });
      if (activeRef.current === id && data?.id) {
        setThread((cur) => (cur.messages.some((m) => m.id === data.id) ? cur : { ...cur, messages: [...cur.messages, data] }));
      }
      loadList();
    } catch (err) {
      setText(body);
      toast.error(err.message);
    }
  };

  const act = async (body, done) => {
    try {
      await api(`/api/admin/chats/${activeId}`, { method: "POST", body });
      toast.success(done);
      lastId.current = 0;
      await loadThread(true);
      loadList();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const toggleAvailable = async (v) => {
    setAvailable(v);
    try {
      await api("/api/admin/presence", { method: "POST", body: { available: v } });
      toast.success(v ? "You will receive new chats" : "New chats will go to other agents");
    } catch (e) {
      setAvailable(!v);
      toast.error(e.message);
    }
  };

  const conv = thread.conversation;
  const scopes = [["mine", "My chats"], ["queue", "Waiting"], ...(me.role === "admin" ? [["all", "All open"]] : []), ["closed", "Closed"]];

  return (
    <div className="grid gap-4 lg:grid-cols-[340px_1fr] h-[calc(100vh-13rem)] min-h-[520px]">
      <Card className="flex flex-col min-h-0">
        <div className="p-3 border-b border-line space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-md bg-surface-2 border border-line px-3 py-2">
            <div>
              <p className="text-[13px] font-medium text-ink">{available ? "Taking new chats" : "Not taking new chats"}</p>
              <p className="text-[12px] text-muted">New chats go to online agents with the fewest open chats</p>
            </div>
            <Toggle checked={available} onChange={toggleAvailable} label="Take new chats" />
          </div>
          <div className="flex gap-1 overflow-x-auto" role="tablist">
            {scopes.map(([k, label]) => (
              <button key={k} role="tab" aria-selected={scope === k} onClick={() => setScope(k)}
                className={`shrink-0 h-8 px-3 rounded-md text-[13px] font-medium cursor-pointer ${scope === k ? "bg-brand text-white" : "text-muted hover:text-ink hover:bg-surface-2"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <ul className="flex-1 overflow-y-auto divide-y divide-line">
          {list.length === 0 && <li className="p-6 text-center text-[13px] text-muted">No chats here.</li>}
          {list.map((c) => (
            <li key={c.id}>
              <button onClick={() => setActiveId(c.id)} className={`w-full text-left px-3 py-3 flex gap-3 cursor-pointer ${activeId === c.id ? "bg-brand-soft" : "hover:bg-surface-2"}`}>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-2 border border-line text-[14px] font-semibold text-ink uppercase">{c.visitorName.slice(0, 1)}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-[14px] font-medium text-ink">{c.visitorName} <span className="font-mono text-[11px] font-normal text-muted">{chatCode(c.id)}</span></span>
                    <span className="shrink-0 text-[11px] text-muted">{ago(c.lastMessageAt)}</span>
                  </span>
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-[13px] text-muted">{c.lastMessage ? `${c.lastMessage.sender === "agent" ? "You: " : ""}${c.lastMessage.body}` : ""}</span>
                    {c.unreadForAgent > 0 && <span className="shrink-0 min-w-5 h-5 px-1 rounded-full bg-brand text-white text-[11px] font-semibold flex items-center justify-center">{c.unreadForAgent}</span>}
                  </span>
                  {scope !== "mine" && <span className="text-[11px] text-muted">{c.agentName ? `with ${c.agentName}` : "waiting for an agent"}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="flex flex-col min-h-0">
        {!conv ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <MessageCircle size={32} className="text-muted" />
            <p className="mt-3 text-[15px] font-medium text-ink">Pick a chat</p>
            <p className="text-[13px] text-muted max-w-xs">Visitors write from the chat button on ekhoneit.com. You get chats automatically while you are online and taking chats.</p>
          </div>
        ) : (
          <>
            <div className="px-4 py-3 border-b border-line flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-ink flex items-center gap-2">
                  {conv.visitorName} <span className="font-mono text-[12px] font-normal text-muted" title={conv.id}>{chatCode(conv.id)}</span> {thread.client ? <Badge tone="brand"><UserRound size={11} /> Client</Badge> : <Badge>Guest</Badge>}
                  {conv.status === "closed" && <Badge>Closed</Badge>}
                </p>
                <p className="text-[12.5px] text-muted flex flex-wrap gap-x-3">
                  {conv.visitorPhone && <a href={`tel:${conv.visitorPhone}`} className="inline-flex items-center gap-1 hover:text-ink"><Phone size={12} /> {conv.visitorPhone}</a>}
                  {thread.client?.email && <span>{thread.client.email}</span>}
                  {thread.client?.company && <span>{thread.client.company}</span>}
                  <span>{conv.agentName ? `Agent: ${conv.agentName}` : "No agent yet"}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!conv.agentId && <Button size="sm" onClick={() => act({ action: "take" }, "Chat is yours")}><Hand size={14} /> Take</Button>}
                {conv.status === "open" && (
                  <Select className="h-8 w-[150px] text-[13px]" value="" onChange={(e) => e.target.value && act({ action: "transfer", agentId: e.target.value }, "Chat transferred")} aria-label="Transfer to">
                    <option value="">Transfer to…</option>
                    {agents.filter((a) => a.id !== conv.agentId).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </Select>
                )}
                {conv.status === "open" ? (
                  <Button size="sm" variant="danger" onClick={() => act({ action: "close" }, "Chat ended. The visitor sees it is closed.")}><CircleX size={14} /> End chat</Button>
                ) : (
                  <Button size="sm" variant="secondary" onClick={() => act({ action: "reopen" }, "Chat reopened")}><RotateCcw size={14} /> Reopen</Button>
                )}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2 bg-surface-2">
              {thread.messages.map((m) =>
                m.sender === "system" ? (
                  <p key={m.id} className="text-center text-[12px] text-muted">{m.body}</p>
                ) : (
                  <div key={m.id} className={`flex ${m.sender === "agent" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[75%] rounded-lg px-3 py-2 text-[14.5px] leading-relaxed whitespace-pre-wrap break-words ${m.sender === "agent" ? "bg-brand text-white rounded-br-sm" : "bg-surface border border-line text-ink rounded-bl-sm"}`}>
                      {m.sender === "agent" && m.authorName !== me.name && <p className="text-[11px] text-white/75 mb-0.5">{m.authorName}</p>}
                      {m.body}
                      <p className={`text-[10.5px] mt-0.5 ${m.sender === "agent" ? "text-white/70" : "text-muted"}`}>{time(m.createdAt)}</p>
                    </div>
                  </div>
                )
              )}
              <div ref={endRef} />
            </div>
            {conv.status === "closed" ? (
              <div className="p-3 border-t border-line flex items-center justify-between gap-3 text-[13px] text-muted">
                This chat has ended. The visitor can start a new chat from the website.
                <Button size="sm" variant="secondary" onClick={() => act({ action: "reopen" }, "Chat reopened")}><RotateCcw size={14} /> Reopen</Button>
              </div>
            ) : (
            <form onSubmit={send} className="p-3 border-t border-line flex gap-2">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={conv.agentId && conv.agentId !== me.id ? `Reply as ${me.name} (assigned to ${conv.agentName})` : "Write a reply…"}
                className="flex-1 h-10 px-3 rounded-md border border-line-strong bg-surface text-[14px] text-ink focus:outline-none focus:border-brand"
                aria-label="Reply"
              />
              <Button type="submit" disabled={!text.trim()}><Send size={15} /> Send</Button>
            </form>
            )}
          </>
        )}
      </Card>
    </div>
  );
}

export { ArrowLeftRight };
