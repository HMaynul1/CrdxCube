"use client";

import { useState, useEffect } from "react";
import { Users, Key, Activity, Shield, RefreshCw, Search, ArrowLeft } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function CreatorAdminClient() {
  const [tab, setTab] = useState<"dashboard" | "users" | "logs">("dashboard");
  const [stats, setStats] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadStats(); }, []);
  useEffect(() => { if (tab === "users") loadUsers(); }, [tab, q]);

  async function loadStats() {
    setLoading(true);
    try {
      const r = await fetch("/api/admin/statistics");
      const d = await r.json();
      setStats(d.stats); setLogs(d.recentLogs ?? []);
    } catch { toast.error("Failed to load stats"); }
    finally { setLoading(false); }
  }

  async function loadUsers() {
    try {
      const r = await fetch(`/api/admin/users${q ? `?q=${q}` : ""}`);
      const d = await r.json();
      setUsers(d.items ?? []);
    } catch { toast.error("Failed to load users"); }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 glass border-b border-border">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center gap-3 h-14">
            <Link href="/vault" className="p-1.5 rounded-lg hover:bg-accent transition-colors">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <Shield className="h-4 w-4 text-primary-foreground" />
            </div>
            <div className="flex-1">
              <h1 className="font-bold text-sm leading-tight">Creator Admin</h1>
              <p className="text-[10px] text-muted-foreground">System management</p>
            </div>
            <button onClick={loadStats} className="p-2 rounded-lg hover:bg-accent transition-colors">
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 pb-0">
            {(["dashboard", "users", "logs"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-4 py-2.5 text-xs font-semibold capitalize border-b-2 transition-colors -mb-px ${
                  tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
                }`}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-4">
        {/* Dashboard */}
        {tab === "dashboard" && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <AdminStat icon={<Users className="h-5 w-5 text-blue-500" />} label="Users" value={stats?.totalUsers ?? "—"} bg="bg-blue-500/10" />
              <AdminStat icon={<Key className="h-5 w-5 text-green-500" />} label="Credentials" value={stats?.totalCredentials ?? "—"} bg="bg-green-500/10" />
              <AdminStat icon={<Activity className="h-5 w-5 text-purple-500" />} label="Active Today" value={stats?.activeToday ?? "—"} bg="bg-purple-500/10" />
            </div>

            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-border">
                <h2 className="font-semibold text-sm">Recent Activity</h2>
              </div>
              <div className="divide-y divide-border">
                {logs.slice(0, 12).map((log: any) => (
                  <div key={log.id} className="px-4 py-3 flex items-center gap-3">
                    <span className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] font-mono rounded-md flex-shrink-0">{log.action}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground truncate">{log.user?.email}</p>
                    </div>
                    <span className="text-[10px] text-muted-foreground flex-shrink-0">
                      {new Date(log.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                ))}
                {logs.length === 0 && !loading && (
                  <p className="px-4 py-8 text-center text-sm text-muted-foreground">No activity yet</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Users */}
        {tab === "users" && (
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <input type="search" placeholder="Search users…" value={q} onChange={(e) => setQ(e.target.value)}
                className="w-full h-11 pl-9 pr-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[500px]">
                  <thead className="bg-muted/50 border-b border-border">
                    <tr>
                      {["User", "Role", "Creds", "Joined"].map((h) => (
                        <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {users.map((u: any) => (
                      <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <p className="font-medium text-sm">@{u.username}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-lg text-xs font-medium ${
                            u.role === "CREATOR" ? "bg-primary/20 text-primary" :
                            u.role === "ADMIN" ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" :
                            "bg-muted text-muted-foreground"
                          }`}>{u.role}</span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground tabular-nums">{u._count?.credentials ?? 0}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                    {users.length === 0 && (
                      <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground text-sm">No users found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Logs */}
        {tab === "logs" && (
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[500px]">
                <thead className="bg-muted/50 border-b border-border">
                  <tr>
                    {["Action", "User", "IP", "Time"].map((h) => (
                      <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {logs.map((log: any) => (
                    <tr key={log.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] font-mono rounded">{log.action}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{log.user?.email}</td>
                      <td className="px-4 py-3 text-xs font-mono text-muted-foreground">{log.ipAddress ?? "—"}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(log.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AdminStat({ icon, label, value, bg }: { icon: React.ReactNode; label: string; value: number | string; bg: string }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-4">
      <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center mb-3`}>{icon}</div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}
