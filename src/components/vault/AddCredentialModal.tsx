"use client";

import { useState } from "react";
import { X, RefreshCw, Eye, EyeOff, Loader2, ChevronDown } from "lucide-react";
import toast from "react-hot-toast";
import { CRED_LABELS, CRED_TYPES, getStrength, generatePassword, generateApiKey } from "@/lib/utils";

interface Props { onClose: () => void; onSaved: () => void; }

export default function AddCredentialModal({ onClose, onSaved }: Props) {
  const [cat, setCat] = useState("PASSWORD");
  const [form, setForm] = useState<Record<string, string>>({});
  const [tags, setTags] = useState("");
  const [show, setShow] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);

  function set(k: string, v: string) { setForm((p) => ({ ...p, [k]: v })); }

  async function generate(field: string) {
    const val = cat === "API_KEY" ? generateApiKey() : generatePassword(24);
    set(field, val);
    toast.success("Generated!");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title) return toast.error("Title is required");
    setLoading(true);
    try {
      const res = await fetch("/api/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form, category: cat,
          tags: tags ? tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
        }),
      });
      const d = await res.json();
      if (!res.ok) toast.error(d.error ?? "Failed to save");
      else { toast.success("Saved securely! 🔐"); onSaved(); }
    } catch { toast.error("Something went wrong"); }
    finally { setLoading(false); }
  }

  const fields = getFields(cat);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Sheet */}
      <div className="relative bg-card w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl max-h-[92vh] flex flex-col shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}>
        {/* Handle */}
        <div className="sm:hidden flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-muted-foreground/30 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border">
          <h2 className="font-bold text-base">Add Credential</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-accent transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <div className="overflow-y-auto flex-1">
          <form onSubmit={submit} className="p-5 space-y-4">
            {/* Type */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Type</label>
              <div className="relative">
                <select value={cat} onChange={(e) => setCat(e.target.value)}
                  className="w-full h-11 px-4 pr-10 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring appearance-none">
                  {CRED_TYPES.map((t) => <option key={t} value={t}>{CRED_LABELS[t]}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>

            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Title <span className="text-destructive">*</span></label>
              <input type="text" required value={form.title ?? ""} onChange={(e) => set("title", e.target.value)}
                placeholder={`e.g. ${getPlaceholderTitle(cat)}`}
                className="w-full h-11 px-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Description</label>
              <textarea value={form.description ?? ""} onChange={(e) => set("description", e.target.value)}
                placeholder="Notes about this credential…" rows={2}
                className="w-full px-4 py-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
            </div>

            {/* Dynamic fields */}
            {fields.text.map((f) => (
              <div key={f.key} className="space-y-1.5">
                <label className="text-sm font-medium">{f.label}</label>
                <input type={f.type ?? "text"} value={form[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)}
                  placeholder={f.ph} inputMode={f.inputMode as any}
                  className="w-full h-11 px-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            ))}

            {fields.secret.map((f) => {
              const strength = f.showStrength && form[f.key] ? getStrength(form[f.key]) : null;
              return (
                <div key={f.key} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">{f.label}</label>
                    {f.canGen && (
                      <button type="button" onClick={() => generate(f.key)}
                        className="flex items-center gap-1 text-xs text-primary hover:underline">
                        <RefreshCw className="h-3 w-3" /> Generate
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input type={show[f.key] ? "text" : "password"} value={form[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)}
                      placeholder={f.ph}
                      className="w-full h-11 px-4 pr-12 rounded-xl border border-input bg-background text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
                    <button type="button" onClick={() => setShow((p) => ({ ...p, [f.key]: !p[f.key] }))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground">
                      {show[f.key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {strength && (
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className={`h-full ${strength.color} rounded-full transition-all`} style={{ width: `${strength.pct}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground w-16">{strength.label}</span>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Tags */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Tags</label>
              <input type="text" value={tags} onChange={(e) => setTags(e.target.value)}
                placeholder="github, prod, backend (comma-separated)"
                className="w-full h-11 px-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>

            {/* Folder + Expiry row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Folder</label>
                <input type="text" value={form.folder ?? ""} onChange={(e) => set("folder", e.target.value)}
                  placeholder="Work, Personal…"
                  className="w-full h-11 px-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Expires</label>
                <input type="date" value={form.expiresAt ? form.expiresAt.split("T")[0] : ""} onChange={(e) => set("expiresAt", e.target.value ? new Date(e.target.value).toISOString() : "")}
                  className="w-full h-11 px-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-1 pb-2">
              <button type="button" onClick={onClose}
                className="flex-1 h-11 rounded-xl border border-border text-sm font-medium hover:bg-accent transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={loading}
                className="flex-1 h-11 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-all active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" />Saving…</> : "Save Securely 🔐"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function getPlaceholderTitle(cat: string) {
  const m: Record<string, string> = {
    PASSWORD: "GitHub Login", API_KEY: "OpenAI API Key", TOKEN: "Bearer Token",
    DATABASE: "Production DB", SSH_KEY: "VPS SSH Key", CLOUD_KEY: "AWS Access Key",
    PAYMENT_KEY: "Stripe Keys", OAUTH_CREDENTIAL: "Google OAuth", CERTIFICATE: "SSL Cert",
    WEBHOOK: "Stripe Webhook", LICENSE: "JetBrains License", CUSTOM: "My Secret",
  };
  return m[cat] ?? "My Credential";
}

function getFields(cat: string) {
  const common = { text: [
    { key: "url", label: "URL / Website", ph: "https://...", type: "url" },
    { key: "username", label: "Username", ph: "your-username" },
    { key: "email", label: "Email", ph: "you@example.com", type: "email", inputMode: "email" },
  ], secret: [] as any[] };

  const map: Record<string, typeof common> = {
    PASSWORD: { ...common, secret: [{ key: "password", label: "Password", ph: "••••••••", canGen: true, showStrength: true }] },
    API_KEY: { text: [{ key: "url", label: "Endpoint URL", ph: "https://api.example.com", type: "url" }], secret: [
      { key: "apiKey", label: "API Key", ph: "sk-...", canGen: true },
      { key: "apiSecret", label: "API Secret", ph: "Optional secret" },
    ]},
    TOKEN: { text: [], secret: [
      { key: "accessToken", label: "Access Token", ph: "eyJ..." },
      { key: "refreshToken", label: "Refresh Token (optional)", ph: "rt_..." },
    ]},
    DATABASE: { text: [], secret: [{ key: "connectionString", label: "Connection String", ph: "postgresql://user:pass@host/db" }] },
    SSH_KEY: { text: [{ key: "publicKey", label: "Public Key", ph: "ssh-rsa AAAA..." }], secret: [
      { key: "privateKey", label: "Private Key", ph: "-----BEGIN RSA PRIVATE KEY-----" },
    ]},
    CLOUD_KEY: { text: [], secret: [
      { key: "apiKey", label: "Access Key ID", ph: "AKIAIOSFODNN7EXAMPLE" },
      { key: "apiSecret", label: "Secret Access Key", ph: "wJalrXUtnFEMI..." },
    ]},
    PAYMENT_KEY: { text: [], secret: [
      { key: "apiKey", label: "Publishable Key", ph: "pk_live_..." },
      { key: "apiSecret", label: "Secret Key", ph: "sk_live_..." },
    ]},
    OAUTH_CREDENTIAL: { text: [{ key: "clientId", label: "Client ID", ph: "client_123" }], secret: [
      { key: "clientSecret", label: "Client Secret", ph: "cs_..." },
    ]},
    CERTIFICATE: { text: [], secret: [{ key: "certificate", label: "Certificate PEM", ph: "-----BEGIN CERTIFICATE-----" }] },
    WEBHOOK: { text: [{ key: "webhookUrl", label: "Webhook URL", ph: "https://...", type: "url" }], secret: [
      { key: "apiSecret", label: "Signing Secret", ph: "whsec_..." },
    ]},
    LICENSE: { text: [], secret: [{ key: "token", label: "License Key", ph: "XXXX-XXXX-XXXX-XXXX" }] },
    CUSTOM: { text: [{ key: "url", label: "URL (optional)", ph: "https://..." }], secret: [
      { key: "token", label: "Secret Value", ph: "Your secret" },
    ]},
  };
  return map[cat] ?? common;
}
