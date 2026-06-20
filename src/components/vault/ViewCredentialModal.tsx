"use client";

import { useEffect, useState } from "react";
import { X, Copy, Eye, EyeOff, Check, Loader2, Trash2, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";
import { CRED_LABELS, CRED_ICONS, formatDate } from "@/lib/utils";

const FIELD_META: Record<string, { label: string; sensitive: boolean }> = {
  url: { label: "URL", sensitive: false },
  username: { label: "Username", sensitive: false },
  email: { label: "Email", sensitive: false },
  clientId: { label: "Client ID", sensitive: false },
  publicKey: { label: "Public Key", sensitive: false },
  webhookUrl: { label: "Webhook URL", sensitive: false },
  password: { label: "Password", sensitive: true },
  token: { label: "Token", sensitive: true },
  apiKey: { label: "API Key", sensitive: true },
  apiSecret: { label: "API Secret", sensitive: true },
  accessToken: { label: "Access Token", sensitive: true },
  refreshToken: { label: "Refresh Token", sensitive: true },
  clientSecret: { label: "Client Secret", sensitive: true },
  privateKey: { label: "Private Key", sensitive: true },
  certificate: { label: "Certificate", sensitive: true },
  pin: { label: "PIN", sensitive: true },
  connectionString: { label: "Connection String", sensitive: true },
};

interface Props { id: string; onClose: () => void; onDeleted: () => void; }

export default function ViewCredentialModal({ id, onClose, onDeleted }: Props) {
  const [cred, setCred] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [vis, setVis] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/credentials/${id}`)
      .then((r) => r.json())
      .then((d) => setCred(d.data))
      .catch(() => toast.error("Failed to load"))
      .finally(() => setLoading(false));
  }, [id]);

  async function copy(key: string, val: string) {
    await navigator.clipboard.writeText(val);
    setCopied(key);
    toast.success(`${FIELD_META[key]?.label ?? key} copied!`);
    setTimeout(() => setCopied(null), 2000);
    setTimeout(() => navigator.clipboard.writeText("").catch(() => {}), 30000);
  }

  async function del() {
    if (!confirm("Delete this credential?")) return;
    await fetch(`/api/credentials/${id}`, { method: "DELETE" });
    toast.success("Deleted");
    onDeleted();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative bg-card w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl max-h-[90vh] flex flex-col shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}>
        <div className="sm:hidden flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-muted-foreground/30 rounded-full" />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !cred ? (
          <div className="p-6 text-center text-muted-foreground">Failed to load</div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-start justify-between px-5 py-4 border-b border-border">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{CRED_ICONS[cred.category] ?? "🔑"}</span>
                <div>
                  <h2 className="font-bold text-base leading-tight">{cred.title}</h2>
                  <p className="text-xs text-muted-foreground">{CRED_LABELS[cred.category]}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={del} className="p-2 rounded-xl text-destructive hover:bg-destructive/10 transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
                <button onClick={onClose} className="p-2 rounded-xl hover:bg-accent transition-colors">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Fields */}
            <div className="overflow-y-auto flex-1 p-5 space-y-3">
              {cred.description && (
                <div className="bg-muted/50 rounded-xl px-4 py-3 text-sm text-muted-foreground">
                  {cred.description}
                </div>
              )}

              {Object.entries(FIELD_META).map(([key, meta]) => {
                const val = cred[key];
                if (!val) return null;
                const isVis = vis[key];
                return (
                  <div key={key} className="bg-muted/40 border border-border/60 rounded-xl p-3.5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{meta.label}</span>
                      <div className="flex items-center gap-1">
                        {meta.sensitive && (
                          <button onClick={() => setVis((p) => ({ ...p, [key]: !p[key] }))}
                            className="p-1 text-muted-foreground hover:text-foreground rounded-md transition-colors">
                            {isVis ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        )}
                        <button onClick={() => copy(key, val)}
                          className={`p-1 rounded-md transition-colors ${copied === key ? "text-emerald-500" : "text-muted-foreground hover:text-foreground"}`}>
                          {copied === key ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        </button>
                        {key === "url" && (
                          <a href={val} target="_blank" rel="noopener noreferrer"
                            className="p-1 rounded-md text-muted-foreground hover:text-foreground transition-colors">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                    <p className={`text-sm break-all leading-relaxed ${meta.sensitive && !isVis ? "font-mono tracking-[0.2em] text-muted-foreground" : "font-mono"}`}>
                      {meta.sensitive && !isVis ? "•".repeat(Math.min(val.length, 24)) : val}
                    </p>
                  </div>
                );
              })}

              {/* Tags */}
              {cred.tags?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Tags</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {cred.tags.map((t: string) => (
                      <span key={t} className="px-2.5 py-1 bg-primary/10 text-primary text-xs rounded-lg font-medium">{t}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Meta */}
              <div className="bg-muted/30 rounded-xl px-4 py-3 space-y-1.5 text-xs text-muted-foreground">
                {cred.folder && <div className="flex items-center gap-2"><span>📁</span>{cred.folder}</div>}
                {cred.expiresAt && <div className="flex items-center gap-2"><span>⏱</span>Expires {formatDate(cred.expiresAt)}</div>}
                <div className="flex items-center gap-2"><span>📅</span>Updated {formatDate(cred.updatedAt)}</div>
                <div className="flex items-center gap-2"><span>🔒</span>AES-256-GCM encrypted</div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
