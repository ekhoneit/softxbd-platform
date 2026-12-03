"use client";

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import toast from "react-hot-toast";
import { Badge, Button, Card, Textarea, api } from "./ui";

export const TICKET_STATUS = {
  open: { label: "Waiting for us", tone: "warning" },
  answered: { label: "Answered", tone: "success" },
  closed: { label: "Closed", tone: "neutral" },
};

const when = (d) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Ticket conversation for staff; refreshes every 10 seconds. */
export default function AgentTicketThread({ ticket: initialTicket, messages: initialMessages }) {
  const [ticket, setTicket] = useState(initialTicket);
  const [messages, setMessages] = useState(initialMessages);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    const t = setInterval(async () => {
      try {
        const { data } = await api(`/api/admin/tickets/${ticket.id}`);
        setTicket(data.ticket);
        setMessages(data.messages);
      } catch {}
    }, 10000);
    return () => clearInterval(t);
  }, [ticket.id]);

  useEffect(() => {
    // block body: scrollIntoView returns a Promise in new browsers, which must not be returned to React
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  const send = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      const { data } = await api(`/api/admin/tickets/${ticket.id}`, { method: "POST", body: { message: text } });
      setMessages((m) => [...m, data]);
      setTicket((t) => ({ ...t, status: "answered" }));
      setText("");
      toast.success("Reply sent");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSending(false);
    }
  };

  const setStatus = async (action) => {
    try {
      const { data } = await api(`/api/admin/tickets/${ticket.id}`, { method: "POST", body: { action } });
      setTicket((t) => ({ ...t, ...data }));
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px] items-start">
      <Card>
        <ol className="p-4 space-y-3">
          {messages.map((m) => (
            <li key={m.id} className={`rounded-md border p-3.5 ${m.fromAgent ? "border-brand/25 bg-brand-soft/60 ml-6" : "border-line bg-surface mr-6"}`}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[14px] font-semibold text-ink">{m.authorName}{m.fromAgent && <span className="ml-1.5 text-[12px] font-medium text-brand">Staff</span>}</p>
                <span className="text-[12px] text-muted">{when(m.createdAt)}</span>
              </div>
              <p className="mt-1.5 text-[14.5px] text-ink whitespace-pre-wrap break-words leading-relaxed">{m.body}</p>
            </li>
          ))}
          <li ref={endRef} />
        </ol>
        <div className="border-t border-line p-4 space-y-3">
          <Textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a reply. The client sees it in the portal." aria-label="Reply" />
          <div className="flex justify-end">
            <Button onClick={send} loading={sending} disabled={!text.trim()}><Send size={15} /> Send reply</Button>
          </div>
        </div>
      </Card>
      <Card className="p-4 space-y-3 text-[14px]">
        <div className="flex items-center justify-between"><span className="text-muted">Status</span><Badge tone={TICKET_STATUS[ticket.status]?.tone}>{TICKET_STATUS[ticket.status]?.label}</Badge></div>
        <div className="flex items-center justify-between"><span className="text-muted">Priority</span>{ticket.priority === "high" ? <Badge tone="danger">Urgent</Badge> : <span className="text-ink">Normal</span>}</div>
        {ticket.agentName && <div className="flex items-center justify-between"><span className="text-muted">Answered by</span><span className="text-ink">{ticket.agentName}</span></div>}
        <div className="pt-3 border-t border-line">
          {ticket.status === "closed" ? (
            <Button variant="secondary" className="w-full" onClick={() => setStatus("reopen")}>Reopen ticket</Button>
          ) : (
            <Button variant="secondary" className="w-full" onClick={() => setStatus("close")}>Close ticket</Button>
          )}
        </div>
      </Card>
    </div>
  );
}
