"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button, Input, Label } from "@/components/ui";

export default function LoginForm({ next = "/" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error: err } = await authClient.signIn.email({ email: email.trim(), password, rememberMe: true });
    if (err) {
      setLoading(false);
      setError(
        err.status === 429
          ? "Too many attempts. Wait a minute and try again."
          : err.status === 401 || err.status === 400
            ? "Email or password is wrong."
            : `The server could not sign you in (${err.status || "network error"}). Check the server logs and settings.`
      );
      return;
    }
    // clients share the user table: they belong in the portal, not here
    const { data } = await authClient.getSession();
    if (data?.user && !["admin", "editor"].includes(data.user.role)) {
      await authClient.signOut();
      setLoading(false);
      setError("This is a client account. Clients sign in at ekhoneit.com/portal.");
      return;
    }
    router.replace(next);
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@ekhoneit.com" />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            id="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute right-1 top-1 h-8 w-8 flex items-center justify-center rounded text-muted hover:text-ink cursor-pointer"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>
      {error && (
        <p role="alert" className="rounded-md border border-danger/25 bg-danger/10 px-3 py-2 text-[13px] text-danger">
          {error}
        </p>
      )}
      <Button type="submit" loading={loading} disabled={!email || !password} className="w-full h-11">
        Sign in <ArrowRight size={16} />
      </Button>
    </form>
  );
}
