"use client";

import { Key, Star, AlertTriangle, TrendingUp, PieChart } from "lucide-react";
import { CRED_LABELS, CRED_ICONS } from "@/lib/utils";

interface Props {
  total: number; favorites: number; expired: number; expiringSoon: number;
  byCategory: Record<string, number>; byMonth: Record<string, number>;
}

export default function AnalyticsClient({ total, favorites, expired, expiringSoon, byCategory, byMonth }: Props) {
  const maxCat = Math.max(...Object.values(byCategory), 1);
  const maxMonth = Math.max(...Object.values(byMonth), 1);
  const sortedCat = Object.entries(byCategory).sort(([, a], [, b]) => b - a);
  const monthEntries = Object.entries(byMonth).slice(-8);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <h1 className="text-lg font-bold">Analytics</h1>
        <p className="text-xs text-muted-foreground">Your vault overview</p>
      </div>

      <div className="flex-1 px-4 py-4 space-y-4">
        {/* Summary grid */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Total Stored" value={total} icon={<Key className="h-5 w-5 text-primary" />} bg="bg-primary/10" />
          <StatCard label="Favorites" value={favorites} icon={<Star className="h-5 w-5 text-yellow-500" />} bg="bg-yellow-500/10" />
          <StatCard label="Expiring Soon" value={expiringSoon} icon={<AlertTriangle className="h-5 w-5 text-yellow-600" />} bg="bg-yellow-500/10" warn={expiringSoon > 0} />
          <StatCard label="Expired" value={expired} icon={<AlertTriangle className="h-5 w-5 text-destructive" />} bg="bg-destructive/10" warn={expired > 0} />
        </div>

        {/* By category */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <PieChart className="h-4 w-4 text-muted-foreground" />
            <h2 className="font-semibold text-sm">By Type</h2>
          </div>
          {sortedCat.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No credentials yet</p>
          ) : (
            <div className="space-y-3">
              {sortedCat.map(([cat, count]) => (
                <div key={cat}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="flex items-center gap-2 text-sm">
                      <span>{CRED_ICONS[cat] ?? "🔑"}</span>
                      <span className="font-medium">{CRED_LABELS[cat] ?? cat}</span>
                    </span>
                    <span className="text-muted-foreground tabular-nums font-medium">{count}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-700"
                      style={{ width: `${(count / maxCat) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Growth over time */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
            <h2 className="font-semibold text-sm">Added Over Time</h2>
          </div>
          {monthEntries.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No data yet</p>
          ) : (
            <div className="space-y-3">
              {monthEntries.map(([month, count]) => (
                <div key={month}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm text-muted-foreground">{month}</span>
                    <span className="text-sm font-medium tabular-nums">{count}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-700"
                      style={{ width: `${(count / maxMonth) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Security health */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <h2 className="font-semibold text-sm mb-4">Security Health</h2>
          <div className="space-y-3">
            <HealthRow label="Expired credentials" value={expired} max={total} good={expired === 0} />
            <HealthRow label="Expiring within 30 days" value={expiringSoon} max={total} good={expiringSoon === 0} />
            <HealthRow label="Favorites organised" value={favorites} max={total} good={favorites > 0} invert />
          </div>
          {total === 0 && <p className="text-sm text-muted-foreground text-center py-4">Add credentials to see your health score</p>}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, bg, warn }: { label: string; value: number; icon: React.ReactNode; bg: string; warn?: boolean }) {
  return (
    <div className={`bg-card border rounded-2xl p-4 ${warn && value > 0 ? "border-yellow-400/50" : "border-border"}`}>
      <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center mb-3`}>{icon}</div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}

function HealthRow({ label, value, max, good, invert }: { label: string; value: number; max: number; good: boolean; invert?: boolean }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  const isGood = invert ? value > 0 : good;
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm text-muted-foreground flex-1">{label}</span>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="text-sm font-medium tabular-nums">{value}</span>
        <div className={`w-2.5 h-2.5 rounded-full ${isGood ? "bg-emerald-500" : "bg-destructive"}`} />
      </div>
    </div>
  );
}
