"use client";
import { useState } from "react";
import Link from "next/link";
import { Shield, ArrowLeft, Mail, Loader2, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";

export default function RecoveryPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSent(true);
    setLoading(false);
    toast.success("Reset link sent if account exists");
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex items-center justify-between px-4 pt-4 safe-top">
        <Link href="/signin" className="p-2 -ml-2 rounded-xl hover:bg-accent transition-colors">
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

      <div className="flex-1 flex flex-col justify-center px-4 py-8 max-w-sm mx-auto w-full">
        <div className="flex justify-center mb-6">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border ${sent ? "bg-emerald-500/10 border-emerald-500/20" : "bg-primary/10 border-primary/20"}`}>
            {sent ? <CheckCircle className="h-8 w-8 text-emerald-500" /> : <Mail className="h-8 w-8 text-primary" />}
          </div>
        </div>

        {sent ? (
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">Check your email</h1>
            <p className="text-sm text-muted-foreground mb-8">
              If <strong>{email}</strong> is registered, we sent a reset link.
            </p>
            <Link href="/signin" className="block w-full h-11 bg-primary text-primary-foreground rounded-xl text-sm font-semibold text-center leading-[44px] hover:opacity-90">
              Back to Sign In
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-center mb-1">Forgot password?</h1>
            <p className="text-sm text-muted-foreground text-center mb-8">Enter your email and we&apos;ll send a reset link</p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Email address</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com" autoComplete="email" inputMode="email"
                  className="w-full h-11 px-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <button type="submit" disabled={loading}
                className="w-full h-11 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:opacity-90 active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" />Sending…</> : "Send Reset Link"}
              </button>
            </form>
            <p className="text-center text-sm text-muted-foreground mt-6">
              Remember it?{" "}
              <Link href="/signin" className="text-primary font-medium hover:underline">Sign in</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
