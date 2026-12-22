"use client";

import { useMemo, useState } from "react";
import { Inbox, Phone, Mail, Trash2, MessageSquare, Building2, Copy } from "lucide-react";
import toast from "react-hot-toast";
import { Badge, Card, ConfirmDialog, EmptyState, Select, Textarea, Button, api } from "./ui";

const STATUS = {
  new: { label: "New", tone: "brand" },
  contacted: { label: "Contacted", tone: "warning" },
  won: { label: "Won", tone: "success" },
  lost: { label: "Lost", tone: "neutral" },
};

const fmt = (d) =>
  new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const waLink = (phone) => {
  const digits = String(phone || "").replace(/[০-৯]/g, (c) => "০১২৩৪৫৬৭৮৯".indexOf(c)).replace(/\D/g, "");
  const intl = digits.startsWith("88") ? digits : `88${digits}`;
  return `https://wa.me/${intl}`;
};

export default function LeadsBoard({ initial, isAdmin }) {
  const [rows, setRows] = useState(initial);
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState(null);
  const [notes, setNotes] = useState({});
  const [toDelete, setToDelete] = useState(null);

  const counts = useMemo(() => {
    const c = { all: rows.length };
    for (const r of rows) c[r.status] = (c[r.status] || 0) + 1;
    return c;
  }, [rows]);
  const shown = filter === "all" ? rows : rows.filter((r) => r.status === filter);

  const update = async (row, patch) => {
    const before = rows;
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, ...patch } : r)));
    try {
      await api(`/api/admin/leads/${row.id}`, { method: "PATCH", body: patch });
      if (patch.status) toast.success(`Marked as ${STATUS[patch.status].label.toLowerCase()}`);
      if (patch.note !== undefined) toast.success("Note saved");
    } catch (e) {
      setRows(before);
      toast.error(e.message);
    }
  };

  const remove = async () => {
    const row = toDelete;
    try {
      await api(`/api/admin/leads/${row.id}`, { method: "DELETE" });
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      toast.success("Lead deleted");
    } catch (e) {
      toast.error(e.message);
    }
    setToDelete(null);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-1.5 mb-4" role="tablist">
        {["all", "new", "contacted", "won", "lost"].map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={filter === k}
            onClick={() => setFilter(k)}
            className={`h-9 px-3 rounded-md border text-[13px] font-medium cursor-pointer transition-colors ${
              filter === k ? "border-brand bg-brand-soft text-brand" : "border-line bg-surface text-muted hover:text-ink"
            }`}
          >
            {k === "all" ? "All" : STATUS[k].label}
            <span className="ml-1.5 font-mono text-[12px]">{counts[k] || 0}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={filter === "all" ? "No messages yet" : `No ${STATUS[filter].label.toLowerCase()} leads`}
          text="Messages sent from the contact form on ekhoneit.com appear here."
        />
      ) : (
        <div className="space-y-2.5">
          {shown.map((row) => {
            const open = openId === row.id;
            return (
              <Card key={row.id} className={`overflow-hidden ${row.status === "new" ? "border-l-[3px] border-l-brand" : ""}`}>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3.5">
                  <button type="button" onClick={() => setOpenId(open ? null : row.id)} className="flex-1 min-w-0 text-left cursor-pointer">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[15px] font-semibold text-ink">{row.name}</p>
                      <Badge tone={STATUS[row.status].tone}>{STATUS[row.status].label}</Badge>
                      {row.business && (
                        <span className="inline-flex items-center gap-1 text-[13px] text-muted"><Building2 size={13} /> {row.business}</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[13px] text-muted truncate">
                      {row.phone}
                      {row.email ? ` · ${row.email}` : ""} · {fmt(row.createdAt)}
                    </p>
                  </button>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <a href={`tel:${row.phone}`} className="h-8 w-8 flex items-center justify-center rounded-md border border-line text-muted hover:text-ink" title="Call">
                      <Phone size={14} />
                    </a>
                    <a href={waLink(row.phone)} target="_blank" rel="noopener noreferrer" className="h-8 w-8 flex items-center justify-center rounded-md border border-line text-muted hover:text-success" title="WhatsApp">
                      <MessageSquare size={14} />
                    </a>
                    {row.email && (
                      <a href={`mailto:${row.email}`} className="h-8 w-8 flex items-center justify-center rounded-md border border-line text-muted hover:text-ink" title="Email">
                        <Mail size={14} />
                      </a>
                    )}
                    <Select value={row.status} onChange={(e) => update(row, { status: e.target.value })} className="h-8 w-[130px] text-[13px]" aria-label="Status">
                      {Object.entries(STATUS).map(([k, s]) => (
                        <option key={k} value={k}>{s.label}</option>
                      ))}
                    </Select>
                    {isAdmin && (
                      <button type="button" onClick={() => setToDelete(row)} className="h-8 w-8 flex items-center justify-center rounded-md text-muted hover:text-danger hover:bg-danger/5 cursor-pointer" aria-label="Delete lead">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
                {open && (
                  <div className="border-t border-line bg-surface-2 px-4 py-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted mb-1.5">Message</p>
                      <p className="text-[14px] text-ink whitespace-pre-wrap leading-relaxed">{row.message || "No message"}</p>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(`${row.name}\n${row.phone}${row.email ? `\n${row.email}` : ""}${row.business ? `\n${row.business}` : ""}\n\n${row.message || ""}`);
                          toast.success("Copied");
                        }}
                        className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-ink cursor-pointer"
                      >
                        <Copy size={13} /> Copy details
                      </button>
                    </div>
                    <div>
                      <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted mb-1.5">Your notes</p>
                      <Textarea
                        rows={3}
                        value={notes[row.id] ?? row.note ?? ""}
                        onChange={(e) => setNotes((n) => ({ ...n, [row.id]: e.target.value }))}
                        placeholder="Called on Tuesday, wants the Growth plan..."
                      />
                      <div className="mt-2 flex justify-end">
                        <Button size="sm" variant="secondary" disabled={(notes[row.id] ?? row.note ?? "") === (row.note ?? "")} onClick={() => update(row, { note: notes[row.id] })}>
                          Save note
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this lead?"
        message="The message and your notes will be removed for good."
        onCancel={() => setToDelete(null)}
        onConfirm={remove}
      />
    </div>
  );
}
