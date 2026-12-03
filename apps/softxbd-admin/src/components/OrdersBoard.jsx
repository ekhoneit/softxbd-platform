"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Trash2, Package } from "lucide-react";
import toast from "react-hot-toast";
import { Badge, Button, Card, ConfirmDialog, Drawer, EmptyState, Input, Label, Select, Textarea, api } from "./ui";

export const ORDER_STATUS = {
  pending: { label: "Pending", tone: "warning" },
  confirmed: { label: "Confirmed", tone: "brand" },
  in_progress: { label: "In progress", tone: "brand" },
  delivered: { label: "Delivered", tone: "success" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

const taka = (n) => `৳${Number(n || 0).toLocaleString("en-IN")}`;
const day = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function OrdersBoard({ initial, clients = [], fixedClient = null, isAdmin = false }) {
  const [rows, setRows] = useState(initial);
  const [filter, setFilter] = useState("all");
  const [edit, setEdit] = useState(null);
  const [draft, setDraft] = useState(null);
  const [pay, setPay] = useState({ amount: "", method: "bKash", note: "" });
  const [creating, setCreating] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const counts = useMemo(() => {
    const c = { all: rows.length };
    for (const r of rows) c[r.status] = (c[r.status] || 0) + 1;
    return c;
  }, [rows]);
  const shown = filter === "all" ? rows : rows.filter((r) => r.status === filter);

  const replace = (o) => {
    setRows((prev) => prev.map((r) => (r.id === o.id ? o : r)));
    setEdit(o);
  };

  const openEdit = (o) => {
    setEdit(o);
    setDraft({ status: o.status, amount: String(o.amount), title: o.title, adminNote: o.adminNote || "" });
    setPay({ amount: "", method: "bKash", note: "" });
  };

  const saveDraft = async () => {
    setSaving(true);
    try {
      const { data } = await api(`/api/admin/orders/${edit.id}`, { method: "PATCH", body: draft });
      replace(data);
      toast.success("Order saved");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const addPayment = async () => {
    setSaving(true);
    try {
      const { data } = await api(`/api/admin/orders/${edit.id}`, { method: "PATCH", body: { payment: pay } });
      replace(data);
      setPay({ amount: "", method: pay.method, note: "" });
      toast.success("Payment added");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const removePayment = async (i) => {
    try {
      const { data } = await api(`/api/admin/orders/${edit.id}`, { method: "PATCH", body: { removePayment: i } });
      replace(data);
      toast.success("Payment removed");
    } catch (e) {
      toast.error(e.message);
    }
  };

  const create = async () => {
    setSaving(true);
    try {
      const { data } = await api("/api/admin/orders", { method: "POST", body: creating });
      setRows((r) => [data, ...r]);
      setCreating(null);
      toast.success(`Order #${data.number} created`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    try {
      await api(`/api/admin/orders/${toDelete.id}`, { method: "DELETE" });
      setRows((r) => r.filter((x) => x.id !== toDelete.id));
      setEdit(null);
      toast.success("Order deleted");
    } catch (e) {
      toast.error(e.message);
    }
    setToDelete(null);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap gap-1.5" role="tablist">
          {["all", ...Object.keys(ORDER_STATUS)].map((k) => (
            <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)}
              className={`h-9 px-3 rounded-md border text-[13px] font-medium cursor-pointer ${filter === k ? "border-brand bg-brand-soft text-brand" : "border-line bg-surface text-muted hover:text-ink"}`}>
              {k === "all" ? "All" : ORDER_STATUS[k].label}
              <span className="ml-1.5 font-mono text-[12px]">{counts[k] || 0}</span>
            </button>
          ))}
        </div>
        <Button onClick={() => setCreating({ userId: fixedClient?.id || clients[0]?.id || "", title: "", amount: "", status: "confirmed", adminNote: "" })} disabled={!fixedClient && clients.length === 0}>
          <Plus size={16} /> New order
        </Button>
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={Package} title="No orders here" text="Orders placed by clients in the portal, or made by you, appear here." />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-[14px]">
            <thead>
              <tr className="text-left text-[12px] uppercase tracking-[0.08em] text-muted border-b border-line">
                <th className="px-4 py-3 font-medium">Order</th>
                {!fixedClient && <th className="px-4 py-3 font-medium">Client</th>}
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium text-right">Amount</th>
                <th className="px-4 py-3 font-medium text-right">Due</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.map((o) => (
                <tr key={o.id} onClick={() => openEdit(o)} className="cursor-pointer hover:bg-surface-2">
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{o.title}</p>
                    <p className="text-[12px] text-muted font-mono">#{o.number}</p>
                  </td>
                  {!fixedClient && (
                    <td className="px-4 py-3">
                      <Link href={`/clients/${o.user?.id}`} onClick={(e) => e.stopPropagation()} className="text-ink hover:text-brand">{o.user?.name}</Link>
                      <p className="text-[12px] text-muted">{o.user?.phone || o.user?.email}</p>
                    </td>
                  )}
                  <td className="px-4 py-3 text-muted whitespace-nowrap">{day(o.createdAt)}</td>
                  <td className="px-4 py-3 text-right font-medium text-ink whitespace-nowrap">{taka(o.amount)}</td>
                  <td className={`px-4 py-3 text-right whitespace-nowrap ${o.amount - o.paid > 0 && o.status !== "cancelled" ? "text-warning font-medium" : "text-muted"}`}>
                    {o.status === "cancelled" ? "—" : taka(Math.max(0, o.amount - o.paid))}
                  </td>
                  <td className="px-4 py-3"><Badge tone={ORDER_STATUS[o.status]?.tone}>{ORDER_STATUS[o.status]?.label}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Drawer
        open={Boolean(edit)}
        onClose={() => !saving && setEdit(null)}
        title={edit ? `Order #${edit.number}` : ""}
        subtitle={edit ? `${edit.user?.name || fixedClient?.name || ""} · placed ${day(edit.createdAt)}` : ""}
        footer={
          <>
            {isAdmin && <Button variant="ghost" onClick={() => setToDelete(edit)} className="mr-auto text-danger"><Trash2 size={15} /> Delete</Button>}
            <Button variant="secondary" onClick={() => setEdit(null)}>Close</Button>
            <Button onClick={saveDraft} loading={saving}>Save</Button>
          </>
        }
      >
        {edit && draft && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="o-title">Title</Label>
                <Input id="o-title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="o-status">Status</Label>
                <Select id="o-status" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
                  {Object.entries(ORDER_STATUS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
                </Select>
              </div>
              <div>
                <Label htmlFor="o-amount" hint="Total price in taka">Amount (৳)</Label>
                <Input id="o-amount" type="number" min={0} value={draft.amount} onChange={(e) => setDraft({ ...draft, amount: e.target.value })} />
              </div>
            </div>
            {edit.clientNote && (
              <div className="rounded-md border border-line bg-surface-2 p-3">
                <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-muted mb-1">Client wrote</p>
                <p className="text-[14px] text-ink whitespace-pre-wrap">{edit.clientNote}</p>
              </div>
            )}
            <div>
              <Label htmlFor="o-note" hint="Only staff see this">Internal note</Label>
              <Textarea id="o-note" rows={3} value={draft.adminNote} onChange={(e) => setDraft({ ...draft, adminNote: e.target.value })} />
            </div>

            <div className="rounded-md border border-line">
              <div className="flex items-center justify-between px-3 py-2.5 border-b border-line">
                <p className="text-[14px] font-semibold text-ink">Payments</p>
                <p className="text-[13px] text-muted">Paid {taka(edit.paid)} · Due <span className={edit.amount - edit.paid > 0 ? "text-warning font-medium" : ""}>{taka(Math.max(0, edit.amount - edit.paid))}</span></p>
              </div>
              {(edit.payments || []).length > 0 && (
                <ul className="divide-y divide-line">
                  {edit.payments.map((p, i) => (
                    <li key={i} className="flex items-center gap-3 px-3 py-2 text-[13px]">
                      <span className="font-medium text-ink">{taka(p.amount)}</span>
                      <span className="text-muted flex-1 truncate">{[p.method, p.note, p.date && day(p.date)].filter(Boolean).join(" · ")}</span>
                      <button onClick={() => removePayment(i)} className="text-muted hover:text-danger cursor-pointer" aria-label="Remove payment"><Trash2 size={14} /></button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="grid grid-cols-[1fr_1fr] sm:grid-cols-[110px_120px_1fr_auto] gap-2 p-3 border-t border-line bg-surface-2">
                <Input type="number" min={0} placeholder="৳ amount" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} aria-label="Amount received" />
                <Select value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })} aria-label="Method">
                  {["bKash", "Nagad", "Bank", "Cash", "Card", "Other"].map((m) => <option key={m}>{m}</option>)}
                </Select>
                <Input placeholder="Note / TrxID" value={pay.note} onChange={(e) => setPay({ ...pay, note: e.target.value })} aria-label="Note" className="col-span-2 sm:col-span-1" />
                <Button onClick={addPayment} loading={saving} disabled={!Number(pay.amount)} className="col-span-2 sm:col-span-1">Add</Button>
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <Drawer
        open={Boolean(creating)}
        onClose={() => !saving && setCreating(null)}
        title="New order"
        subtitle="It shows in the client's portal right away"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreating(null)}>Cancel</Button>
            <Button onClick={create} loading={saving} disabled={!creating?.userId || !creating?.title?.trim()}>Create order</Button>
          </>
        }
      >
        {creating && (
          <div className="space-y-4">
            {!fixedClient && (
              <div>
                <Label htmlFor="c-client" required>Client</Label>
                <Select id="c-client" value={creating.userId} onChange={(e) => setCreating({ ...creating, userId: e.target.value })}>
                  {clients.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.phone || c.email}</option>)}
                </Select>
              </div>
            )}
            <div>
              <Label htmlFor="c-title" required>What is the order for?</Label>
              <Input id="c-title" value={creating.title} onChange={(e) => setCreating({ ...creating, title: e.target.value })} placeholder="গ্রোথ প্ল্যান, ল্যান্ডিং পেজ..." />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="c-amount">Amount (৳)</Label>
                <Input id="c-amount" type="number" min={0} value={creating.amount} onChange={(e) => setCreating({ ...creating, amount: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="c-status">Status</Label>
                <Select id="c-status" value={creating.status} onChange={(e) => setCreating({ ...creating, status: e.target.value })}>
                  {Object.entries(ORDER_STATUS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="c-note" hint="Only staff see this">Internal note</Label>
              <Textarea id="c-note" rows={3} value={creating.adminNote} onChange={(e) => setCreating({ ...creating, adminNote: e.target.value })} />
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog open={Boolean(toDelete)} title={`Delete order #${toDelete?.number}?`} message="The client will no longer see it in the portal." onCancel={() => setToDelete(null)} onConfirm={remove} />
    </div>
  );
}
