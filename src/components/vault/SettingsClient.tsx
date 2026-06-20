"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { signOut } from "next-auth/react";
import { Sun, Moon, Monitor, Shield, User, Palette, LogOut, ChevronRight, Check } from "lucide-react";
import toast from "react-hot-toast";

const ACCENTS = [
  { id: "violet", label: "Violet", color: "#7c3aed" },
  { id: "ocean", label: "Ocean", color: "#0284c7" },
  { id: "emerald", label: "Emerald", color: "#059669" },
  { id: "rose", label: "Rose", color: "#e11d48" },
  { id: "amber", label: "Amber", color: "#d97706" },
  { id: "slate", label: "Slate", color: "#475569" },
];

export default function SettingsClient({ user }: { user: { name: string; email: string } }) {
  const { theme, setTheme } = useTheme();
  const [accent, setAccent] = useState("violet");
  const [tab, setTab] = useState<"account" | "appearance" | "security">("account");

  function applyAccent(id: string) {
    setAccent(id);
    document.documentElement.setAttribute("data-accent", id === "violet" ? "" : id);
    toast.success("Theme applied!");
  }

  const tabs = [
    { id: "account", label: "Account", icon: User },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "security", label: "Security", icon: Shield },
  ] as const;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <h1 className="text-lg font-bold">Settings</h1>
        <p className="text-xs text-muted-foreground">Manage your account & preferences</p>
      </div>

      <div className="flex-1 px-4 py-4 space-y-4">
        {/* Tab row */}
        <div className="flex gap-1 bg-muted p-1 rounded-xl">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                tab === t.id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}>
              <t.icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        {/* Account tab */}
        {tab === "account" && (
          <div className="space-y-3">
            {/* Profile card */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center text-xl font-bold text-primary flex-shrink-0">
                  {user.name[0]?.toUpperCase() ?? "U"}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-base truncate">{user.name}</p>
                  <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Display Name</label>
                  <input defaultValue={user.name}
                    className="w-full h-11 px-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Email</label>
                  <input defaultValue={user.email} disabled
                    className="w-full h-11 px-4 rounded-xl border border-input bg-muted text-sm opacity-60 cursor-not-allowed" />
                  <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
                </div>
                <button onClick={() => toast.success("Profile saved!")}
                  className="w-full h-11 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-all active:scale-95">
                  Save Changes
                </button>
              </div>
            </div>

            {/* Sign out */}
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <button onClick={() => signOut({ callbackUrl: "/" })}
                className="flex items-center justify-between w-full px-5 py-4 hover:bg-accent transition-colors text-destructive">
                <div className="flex items-center gap-3">
                  <LogOut className="h-5 w-5" />
                  <div className="text-left">
                    <p className="text-sm font-medium">Sign out</p>
                    <p className="text-xs text-muted-foreground">Signed in as {user.email}</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
          </div>
        )}

        {/* Appearance tab */}
        {tab === "appearance" && (
          <div className="space-y-4">
            {/* Color mode */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <h3 className="font-semibold text-sm mb-4">Color Mode</h3>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "light", label: "Light", icon: Sun },
                  { value: "dark", label: "Dark", icon: Moon },
                  { value: "system", label: "System", icon: Monitor },
                ].map((m) => (
                  <button key={m.value} onClick={() => setTheme(m.value)}
                    className={`flex flex-col items-center gap-2 py-3.5 rounded-xl border transition-all ${
                      theme === m.value ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-accent"
                    }`}>
                    <m.icon className="h-5 w-5" />
                    <span className="text-xs font-medium">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Accent color */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <h3 className="font-semibold text-sm mb-4">Accent Color</h3>
              <div className="grid grid-cols-3 gap-2">
                {ACCENTS.map((a) => (
                  <button key={a.id} onClick={() => applyAccent(a.id)}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border transition-all ${
                      accent === a.id ? "border-primary bg-primary/10" : "border-border hover:bg-accent"
                    }`}>
                    <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center"
                      style={{ backgroundColor: a.color }}>
                      {accent === a.id && <Check className="h-3.5 w-3.5 text-white" />}
                    </div>
                    <span className="text-xs font-medium">{a.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Security tab */}
        {tab === "security" && (
          <div className="space-y-3">
            <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border">
              {[
                { icon: Shield, label: "Change Password", desc: "Update your master vault password", action: "Change" },
                { icon: Shield, label: "Two-Factor Auth", desc: "Add TOTP authenticator for extra security", action: "Enable" },
                { icon: Shield, label: "Active Sessions", desc: "View and revoke active logins", action: "Manage" },
                { icon: Shield, label: "Export Vault", desc: "Download encrypted backup of all credentials", action: "Export" },
                { icon: Shield, label: "Recovery Codes", desc: "Generate one-time backup codes", action: "Generate" },
              ].map((item) => (
                <button key={item.label}
                  onClick={() => toast(`${item.label} — coming soon`, { icon: "🔐" })}
                  className="flex items-center justify-between w-full px-5 py-4 hover:bg-accent transition-colors text-left">
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                  </div>
                  <span className="text-xs text-primary font-medium flex-shrink-0 ml-3">{item.action} →</span>
                </button>
              ))}
            </div>

            {/* Danger zone */}
            <div className="bg-destructive/5 border border-destructive/20 rounded-2xl p-5">
              <h3 className="font-semibold text-sm text-destructive mb-1">Danger Zone</h3>
              <p className="text-xs text-muted-foreground mb-4">Permanent actions — cannot be undone.</p>
              <button onClick={() => toast.error("Requires email confirmation to delete account")}
                className="w-full h-10 border border-destructive text-destructive rounded-xl text-sm font-medium hover:bg-destructive/10 transition-colors">
                Delete Account
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
