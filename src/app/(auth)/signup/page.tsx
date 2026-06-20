"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shield, Eye, EyeOff, Loader2, ArrowLeft, Check, X } from "lucide-react";
import toast from "react-hot-toast";
import { getStrength } from "@/lib/utils";

export default function SignUpPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", username: "", displayName: "", password: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const strength = getStrength(form.password);
  const rules = [
    { ok: form.password.length >= 12, label: "12+ characters" },
    { ok: /[A-Z]/.test(form.password), label: "Uppercase" },
    { ok: /[0-9]/.test(form.password), label: "Number" },
    { ok: /[^A-Za-z0-9]/.test(form.password), label: "Special char" },
  ];

  function set(k: string, v: string) { setForm((p) => ({ ...p, [k]: v })); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error("Passwords don't match");
    if (!rules.every((r) => r.ok)) return toast.error("Password too weak");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, username: form.username, displayName: form.displayName, password: form.password }),
      });
      const data = await res.json();
      if (!res.ok) toast.error(data.error ?? "Registration failed");
      else { toast.success("Vault created! Please sign in. 🎉"); router.push("/signin"); }
    } catch { toast.error("Something went wrong"); }
    finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex items-center justify-between px-4 pt-4 safe-top">
        <Link href="/" className="p-2 -ml-2 rounded-xl hover:bg-accent transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
            <Shield className="h-3.5 w-3.5 text-primary-foreground" />
          </div>
          <span className="text-sm font-bold">CredVault Pro</span>
        </div>
        <div className="w-9" />
      </div>

      <div className="flex-1 px-4 py-6 max-w-sm mx-auto w-full">
        <div className="flex justify-center mb-5">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Shield className="h-7 w-7 text-primary" />
          </div>
        </div>
        <h1 className="text-2xl font-bold text-center mb-1">Create your vault</h1>
        <p className="text-sm text-muted-foreground text-center mb-7">Free forever for personal use</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Email address</label>
            <input type="email" autoComplete="email" inputMode="email" required value={form.email}
              onChange={(e) => set("email", e.target.value)} placeholder="you@example.com"
              className="w-full h-11 px-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Username</label>
              <input type="text" autoComplete="username" required value={form.username}
                onChange={(e) => set("username", e.target.value)} placeholder="johndoe"
                className="w-full h-11 px-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Display name</label>
              <input type="text" value={form.displayName}
                onChange={(e) => set("displayName", e.target.value)} placeholder="John Doe"
                className="w-full h-11 px-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Password</label>
            <div className="relative">
              <input type={show ? "text" : "password"} autoComplete="new-password" required value={form.password}
                onChange={(e) => set("password", e.target.value)} placeholder="Strong password"
                className="w-full h-11 px-4 pr-12 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              <button type="button" onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground">
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {form.password && (
              <div className="space-y-2 mt-2">
                <div className="flex items-center gap-1.5">
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${strength.color}`} style={{ width: `${strength.pct}%` }} />
                  </div>
                  <span className="text-xs text-muted-foreground w-16 text-right">{strength.label}</span>
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {rules.map((r) => (
                    <div key={r.label} className={`flex items-center gap-1 text-xs ${r.ok ? "text-emerald-600" : "text-muted-foreground"}`}>
                      {r.ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />} {r.label}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Confirm password</label>
            <input type="password" autoComplete="new-password" required value={form.confirm}
              onChange={(e) => set("confirm", e.target.value)} placeholder="Repeat password"
              className={`w-full h-11 px-4 rounded-xl border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring ${form.confirm && form.confirm !== form.password ? "border-destructive" : "border-input"}`} />
          </div>

          <button type="submit" disabled={loading}
            className="w-full h-11 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:opacity-90 transition-all active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2 mt-2">
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" />Creating vault…</> : "Create Vault"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-border text-center">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/signin" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
