"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Search, RefreshCw, Filter, Star, AlertTriangle, Key, ScanLine } from "lucide-react";
import toast from "react-hot-toast";
import { CRED_LABELS, CRED_TYPES } from "@/lib/utils";
import CredentialCard from "./CredentialCard";
import AddCredentialModal from "./AddCredentialModal";
import ViewCredentialModal from "./ViewCredentialModal";

interface Stats { total: number; favorites: number; expiringSoon: number }
interface Props { userName: string; stats: Stats }

export default function VaultClient({ userName, stats: init }: Props) {
  const [creds, setCreds] = useState<any[]>([]);
  const [stats, setStats] = useState(init);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("ALL");
  const [showAdd, setShowAdd] = useState(false);
  const [viewId, setViewId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ pageSize: "100" });
      if (q) p.set("q", q);
      if (cat !== "ALL") p.set("category", cat);
      const r = await fetch(`/api/credentials?${p}`);
      const d = await r.json();
      setCreds(d.items ?? []);
    } catch { toast.error("Failed to load"); }
    finally { setLoading(false); }
  }, [q, cat]);

  useEffect(() => {
    const t = setTimeout(load, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [load]);

  async function deleteCred(id: string) {
    if (!confirm("Delete this credential? This cannot be undone.")) return;
    await fetch(`/api/credentials/${id}`, { method: "DELETE" });
    toast.success("Deleted");
    load();
  }

  async function toggleFav(id: string, current: boolean) {
    await fetch(`/api/credentials/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFavorite: !current }),
    });
    load();
  }

  const categories = ["ALL", ...CRED_TYPES.slice(0, 6)];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-lg font-bold leading-tight">My Vault</h1>
            <p className="text-xs text-muted-foreground">Hi {userName} 👋</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={load} className="p-2 rounded-xl border border-border hover:bg-accent transition-colors">
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              onClick={() => setShowAdd(true)}
              className="flex items-center gap-1.5 bg-primary text-primary-foreground px-3 py-2 rounded-xl text-sm font-medium hover:opacity-90 transition-all active:scale-95 shadow-sm shadow-primary/20"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>
        </div>

        {/* Stats strip */}
        <div className="flex gap-2 mb-3">
          <StatPill icon={<Key className="h-3 w-3" />} label={`${stats.total} total`} />
          <StatPill icon={<Star className="h-3 w-3 text-yellow-500" />} label={`${stats.favorites} fav`} />
          {stats.expiringSoon > 0 && (
            <StatPill icon={<AlertTriangle className="h-3 w-3 text-yellow-600" />} label={`${stats.expiringSoon} expiring`} warn />
          )}
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <input
            type="search" inputMode="search"
            placeholder="Search credentials, tags…"
            value={q} onChange={(e) => setQ(e.target.value)}
            className="w-full h-10 pl-9 pr-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Category pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((c) => (
            <button key={c}
              onClick={() => setCat(c)}
              className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                cat === c ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted text-muted-foreground hover:bg-accent"
              }`}>
              {c === "ALL" ? "All" : CRED_LABELS[c]}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 py-4">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-28 rounded-2xl shimmer-bg" />
            ))}
          </div>
        ) : creds.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <Key className="h-8 w-8 text-primary/60" />
            </div>
            <h3 className="font-semibold mb-1.5">{q ? "No results found" : "Your vault is empty"}</h3>
            <p className="text-sm text-muted-foreground mb-5 max-w-xs">
              {q ? "Try a different search term" : "Add your first credential to get started"}
            </p>
            {!q && (
              <button onClick={() => setShowAdd(true)}
                className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl text-sm font-medium hover:opacity-90 transition-all active:scale-95">
                <Plus className="h-4 w-4" />
                Add First Credential
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {creds.map((c) => (
              <CredentialCard key={c.id} cred={c}
                onView={() => setViewId(c.id)}
                onDelete={() => deleteCred(c.id)}
                onToggleFav={() => toggleFav(c.id, c.isFavorite)} />
            ))}
          </div>
        )}
      </div>

      {/* FAB on mobile */}
      <button
        onClick={() => setShowAdd(true)}
        className="md:hidden fixed bottom-20 right-4 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg shadow-primary/30 flex items-center justify-center hover:opacity-90 active:scale-95 transition-all z-30"
      >
        <Plus className="h-6 w-6" />
      </button>

      {showAdd && <AddCredentialModal onClose={() => setShowAdd(false)} onSaved={() => { setShowAdd(false); load(); }} />}
      {viewId && <ViewCredentialModal id={viewId} onClose={() => setViewId(null)} onDeleted={() => { setViewId(null); load(); }} />}
    </div>
  );
}

function StatPill({ icon, label, warn }: { icon: React.ReactNode; label: string; warn?: boolean }) {
  return (
    <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${warn ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" : "bg-muted text-muted-foreground"}`}>
      {icon}{label}
    </div>
  );
}
