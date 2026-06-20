"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Shield, Key, BarChart3, Settings, LogOut, ShieldAlert, Home } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/vault", label: "Vault", icon: Key },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

interface Props {
  userName: string;
  userEmail: string;
  role: string;
}

export default function DashboardNav({ userName, userEmail, role }: Props) {
  const path = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 bottom-0 w-56 border-r border-border bg-card z-40">
        {/* Brand */}
        <Link href="/vault" className="flex items-center gap-2.5 px-4 py-4 border-b border-border hover:bg-accent transition-colors">
          <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center flex-shrink-0">
            <Shield className="h-4 w-4 text-primary-foreground" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm truncate">CredVault Pro</p>
            <p className="text-xs text-muted-foreground truncate">Secure Vault</p>
          </div>
        </Link>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                path.startsWith(item.href)
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              )}>
              <item.icon className="h-4 w-4 flex-shrink-0" />
              {item.label}
            </Link>
          ))}
          {role === "CREATOR" && (
            <Link href="/creator-admin"
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                path.startsWith("/creator-admin")
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              )}>
              <ShieldAlert className="h-4 w-4 flex-shrink-0" />
              Admin Panel
            </Link>
          )}
        </nav>

        {/* User footer */}
        <div className="p-3 border-t border-border space-y-1">
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-muted/50">
            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 text-xs font-bold text-primary">
              {userName[0]?.toUpperCase() ?? "U"}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium truncate">{userName}</p>
              <p className="text-[10px] text-muted-foreground truncate">{userEmail}</p>
            </div>
          </div>
          <button onClick={() => signOut({ callbackUrl: "/" })}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-all">
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass border-t border-border safe-bottom">
        <div className="flex items-center justify-around h-14">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl transition-all",
                path.startsWith(item.href) ? "text-primary" : "text-muted-foreground"
              )}>
              <item.icon className="h-5 w-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          ))}
          {role === "CREATOR" && (
            <Link href="/creator-admin"
              className={cn(
                "flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl transition-all",
                path.startsWith("/creator-admin") ? "text-primary" : "text-muted-foreground"
              )}>
              <ShieldAlert className="h-5 w-5" />
              <span className="text-[10px] font-medium">Admin</span>
            </Link>
          )}
        </div>
      </nav>
    </>
  );
}
