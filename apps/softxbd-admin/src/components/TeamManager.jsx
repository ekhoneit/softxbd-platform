"use client";

import { useState } from "react";
import { Plus, Trash2, KeyRound, Shield } from "lucide-react";
import toast from "react-hot-toast";
import { Badge, Button, Card, ConfirmDialog, Drawer, Input, Label, Select, api } from "./ui";

const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Never");

export default function TeamManager({ initial, me }) {
  const [rows, setRows] = useState(initial);
  const [form, setForm] = useState(null); // new member
  const [pwFor, setPwFor] = useState(null);
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const isAdmin = me.role === "admin";

  const create = async () => {
    setSaving(true);
    try {
      const { data } = await api("/api/admin/team", { method: "POST", body: form });
      setRows((r) => [...r, data]);
      toast.success(`${data.name} can sign in now`);
      setForm(null);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const changeRole = async (row, role) => {
    const before = rows;
    setRows((r) => r.map((u) => (u.id === row.id ? { ...u, role } : u)));
    try {
      await api(`/api/admin/team/${row.id}`, { method: "PATCH", body: { role } });
      toast.success("Role updated");
    } catch (e) {
      setRows(before);
      toast.error(e.message);
    }
  };

  const setNewPassword = async () => {
    setSaving(true);
    try {
      await api(`/api/admin/team/${pwFor.id}`, { method: "PATCH", body: { password } });
      toast.success("Password changed");
      setPwFor(null);
      setPassword("");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    try {
      await api(`/api/admin/team/${toDelete.id}`, { method: "DELETE" });
      setRows((r) => r.filter((u) => u.id !== toDelete.id));
      toast.success("Account removed");
    } catch (e) {
      toast.error(e.message);
    }
    setToDelete(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-3">
        <p className="text-[13px] text-muted">
          <b className="text-ink font-medium">Admin</b>: everything, including team. <b className="text-ink font-medium">Editor</b>: website content and leads.
        </p>
        {isAdmin && (
          <Button onClick={() => setForm({ name: "", email: "", password: "", role: "editor" })}>
            <Plus size={16} /> Add member
          </Button>
        )}
      </div>

      <Card className="divide-y divide-line">
        {rows.map((u) => (
          <div key={u.id} className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3.5">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand font-semibold uppercase">
                {(u.name || u.email).slice(0, 1)}
              </span>
              <div className="min-w-0">
                <p className="text-[15px] font-medium text-ink truncate">
                  {u.name} {u.id === me.id && <span className="text-[12px] text-muted font-normal">(you)</span>}
                </p>
                <p className="text-[13px] text-muted truncate">{u.email} · last active {fmt(u.lastActive)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {isAdmin && u.id !== me.id ? (
                <Select value={u.role} onChange={(e) => changeRole(u, e.target.value)} className="h-8 w-[110px] text-[13px]" aria-label="Role">
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                </Select>
              ) : (
                <Badge tone={u.role === "admin" ? "brand" : "neutral"}>
                  <Shield size={11} /> {u.role === "admin" ? "Admin" : "Editor"}
                </Badge>
              )}
              {isAdmin && (
                <button type="button" onClick={() => { setPwFor(u); setPassword(""); }} className="h-8 w-8 flex items-center justify-center rounded-md border border-line text-muted hover:text-ink cursor-pointer" title="Set a new password">
                  <KeyRound size={14} />
                </button>
              )}
              {isAdmin && u.id !== me.id && (
                <button type="button" onClick={() => setToDelete(u)} className="h-8 w-8 flex items-center justify-center rounded-md text-muted hover:text-danger hover:bg-danger/5 cursor-pointer" aria-label="Remove">
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        ))}
      </Card>

      <Drawer
        open={Boolean(form)}
        onClose={() => !saving && setForm(null)}
        title="Add team member"
        subtitle="They can sign in right away. No email verification."
        footer={
          <>
            <Button variant="secondary" onClick={() => setForm(null)} disabled={saving}>Cancel</Button>
            <Button onClick={create} loading={saving}>Create account</Button>
          </>
        }
      >
        {form && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); create(); }}>
            <div>
              <Label htmlFor="t-name" required>Name</Label>
              <Input id="t-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="t-email" required>Email</Label>
              <Input id="t-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="t-pass" required hint="At least 8 characters. Share it with them privately.">Password</Label>
              <Input id="t-pass" type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" />
            </div>
            <div>
              <Label htmlFor="t-role">Role</Label>
              <Select id="t-role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </Select>
            </div>
            <button type="submit" className="hidden" />
          </form>
        )}
      </Drawer>

      <Drawer
        open={Boolean(pwFor)}
        onClose={() => !saving && setPwFor(null)}
        title={`New password for ${pwFor?.name || ""}`}
        subtitle={pwFor?.id === me.id ? "You stay signed in." : "They will be signed out on every device."}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPwFor(null)} disabled={saving}>Cancel</Button>
            <Button onClick={setNewPassword} loading={saving} disabled={password.length < 8}>Set password</Button>
          </>
        }
      >
        <Label htmlFor="t-newpass" hint="At least 8 characters">New password</Label>
        <Input id="t-newpass" type="text" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
      </Drawer>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Remove ${toDelete?.name}?`}
        message="They will not be able to sign in any more."
        confirmLabel="Remove"
        onCancel={() => setToDelete(null)}
        onConfirm={remove}
      />
    </div>
  );
}
