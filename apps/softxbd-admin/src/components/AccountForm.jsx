"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { Button, Card, Input, Label } from "./ui";

export default function AccountForm({ user }) {
  const [name, setName] = useState(user.name);
  const [savingName, setSavingName] = useState(false);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [savingPw, setSavingPw] = useState(false);

  const saveName = async (e) => {
    e.preventDefault();
    setSavingName(true);
    const { error } = await authClient.updateUser({ name: name.trim() });
    setSavingName(false);
    if (error) toast.error(error.message || "Could not save");
    else toast.success("Name updated");
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pw.next.length < 8) return toast.error("New password must be at least 8 characters");
    if (pw.next !== pw.confirm) return toast.error("The two new passwords do not match");
    setSavingPw(true);
    const { error } = await authClient.changePassword({ currentPassword: pw.current, newPassword: pw.next, revokeOtherSessions: true });
    setSavingPw(false);
    if (error) return toast.error(error.status === 400 ? "Current password is wrong" : error.message || "Could not change password");
    setPw({ current: "", next: "", confirm: "" });
    toast.success("Password changed. Other devices were signed out.");
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2 items-start">
      <Card className="p-5 sm:p-6">
        <h2 className="text-[16px] font-semibold text-ink">Profile</h2>
        <form onSubmit={saveName} className="mt-4 space-y-4">
          <div>
            <Label htmlFor="a-name">Name</Label>
            <Input id="a-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="a-email" hint="Ask another admin to change it">Email</Label>
            <Input id="a-email" value={user.email} disabled />
          </div>
          <Button type="submit" loading={savingName} disabled={!name.trim() || name.trim() === user.name}>Save</Button>
        </form>
      </Card>
      <Card className="p-5 sm:p-6">
        <h2 className="text-[16px] font-semibold text-ink">Change password</h2>
        <form onSubmit={savePassword} className="mt-4 space-y-4">
          <div>
            <Label htmlFor="a-cur">Current password</Label>
            <Input id="a-cur" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="a-new" hint="At least 8 characters">New password</Label>
            <Input id="a-new" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="a-conf">Repeat new password</Label>
            <Input id="a-conf" type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
          </div>
          <Button type="submit" loading={savingPw} disabled={!pw.current || !pw.next}>Change password</Button>
        </form>
      </Card>
    </div>
  );
}
